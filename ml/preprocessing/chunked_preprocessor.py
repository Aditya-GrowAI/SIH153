"""
Chunked streaming preprocessor for large network flow datasets (e.g. CTU-13, UNSW-NB15).

Processes massive (10+ GB) CSV and .binetflow files in memory-safe batches/chunks,
applies schema normalization and attack-stage mapping per chunk, and saves
partitioned Parquet files into the interim/processed data directory.
"""

from __future__ import annotations

import argparse
import logging
import os
from pathlib import Path
from typing import Generator, Optional, Sequence

import pandas as pd

from ml.data.adapters.base import DatasetAdapter
from ml.data.adapters.ctu13 import CTU13Adapter
from ml.data.adapters.generic_csv import GenericCSVAdapter
from ml.data.adapters.registry import get_adapter
from ml.data.adapters.unsw_nb15 import UNSWNB15Adapter
from ml.features.attack_state_mapper import AttackStateMapper

logger = logging.getLogger(__name__)


class ChunkedDatasetPreprocessor:
    """
    Stream-processes large datasets in bounded-memory chunks.
    Guarantees that RAM consumption remains low even on 10+ GB raw files.
    """

    def __init__(
        self,
        dataset_name: str = "ctu13",
        raw_dir: Optional[str | Path] = None,
        output_dir: Optional[str | Path] = None,
        chunk_size: int = 100_000,
        scenario: Optional[str] = None,
    ) -> None:
        self.dataset_name = dataset_name.lower()
        
        # Configuration-driven directory resolution (env vars -> explicit -> defaults)
        default_raw = os.getenv("AEGIS_DATA_DIR", f"data/raw/{self.dataset_name}")
        default_out = os.getenv("AEGIS_INTERIM_DIR", f"data/interim/{self.dataset_name}")
        
        self.raw_dir = Path(raw_dir if raw_dir is not None else default_raw)
        self.output_dir = Path(output_dir if output_dir is not None else default_out)
        self.chunk_size = chunk_size
        self.scenario = scenario
        self.mapper = AttackStateMapper(dataset_name=self.dataset_name)

    def get_source_files(self) -> list[Path]:
        """Discover raw files based on dataset conventions."""
        if not self.raw_dir.exists():
            raise FileNotFoundError(
                f"Source directory not found: {self.raw_dir}\n"
                f"Please ensure dataset files are placed in the configured path."
            )

        patterns = ["*.binetflow", "*.csv", "*.CSV"]
        files: list[Path] = []
        for pat in patterns:
            files.extend(sorted(self.raw_dir.glob(pat)))

        if self.scenario:
            files = [f for f in files if self.scenario.lower() in f.name.lower()]

        if not files:
            raise FileNotFoundError(
                f"No matching files found in {self.raw_dir} for scenario='{self.scenario}'"
            )
        return files

    def stream_and_normalize_file(
        self, file_path: Path
    ) -> Generator[pd.DataFrame, None, None]:
        """
        Yields normalized and stage-mapped DataFrames chunk by chunk.
        """
        logger.info("Streaming file: %s (chunk_size=%d)", file_path.name, self.chunk_size)
        adapter = get_adapter(self.dataset_name, data_dir=self.raw_dir)

        # Read in chunks
        chunk_reader = pd.read_csv(
            file_path,
            chunksize=self.chunk_size,
            low_memory=False,
            on_bad_lines="warn",
        )

        for chunk_idx, raw_chunk in enumerate(chunk_reader):
            raw_chunk.columns = raw_chunk.columns.str.strip()
            raw_chunk["_scenario_file"] = file_path.stem

            # Normalize chunk
            norm_chunk = adapter.normalize(raw_chunk)
            
            # Map attack stages
            norm_chunk = self.mapper.map_column(norm_chunk)

            logger.debug(
                "Processed chunk %d (%d rows) from %s",
                chunk_idx,
                len(norm_chunk),
                file_path.name,
            )
            yield norm_chunk

    def process_all(self, max_chunks_per_file: Optional[int] = None) -> list[Path]:
        """
        Processes all files chunk by chunk and saves partitioned parquet files.
        Returns list of created parquet file paths.
        """
        self.output_dir.mkdir(parents=True, exist_ok=True)
        files = self.get_source_files()
        saved_partitions: list[Path] = []
        total_rows_processed = 0

        for file_path in files:
            stem = file_path.stem
            chunk_gen = self.stream_and_normalize_file(file_path)

            for chunk_idx, norm_chunk in enumerate(chunk_gen):
                if max_chunks_per_file and chunk_idx >= max_chunks_per_file:
                    logger.info("Reached max chunks limit (%d) for %s", max_chunks_per_file, file_path.name)
                    break

                out_partition = self.output_dir / f"{stem}_part_{chunk_idx:04d}.parquet"
                norm_chunk.to_parquet(out_partition, index=False, compression="snappy")
                saved_partitions.append(out_partition)
                total_rows_processed += len(norm_chunk)

        logger.info(
            "Completed chunked preprocessing. Total rows: %d across %d partitions in %s",
            total_rows_processed,
            len(saved_partitions),
            self.output_dir,
        )
        return saved_partitions


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Chunked Preprocessor for Large Network Datasets (CTU-13 / UNSW-NB15)"
    )
    parser.add_argument(
        "--dataset",
        type=str,
        default="ctu13",
        choices=["ctu13", "unsw_nb15", "generic"],
        help="Dataset name to process",
    )
    parser.add_argument(
        "--raw-dir",
        type=str,
        default=None,
        help="Path to raw dataset directory (defaults to data/raw/<dataset> or $AEGIS_DATA_DIR)",
    )
    parser.add_argument(
        "--output-dir",
        type=str,
        default=None,
        help="Path to output interim directory (defaults to data/interim/<dataset> or $AEGIS_INTERIM_DIR)",
    )
    parser.add_argument(
        "--chunk-size",
        type=int,
        default=100_000,
        help="Number of rows per processing chunk",
    )
    parser.add_argument(
        "--scenario",
        type=str,
        default=None,
        help="Filter to specific scenario/file name",
    )
    parser.add_argument(
        "--max-chunks",
        type=int,
        default=None,
        help="Limit number of chunks (useful for quick smoke tests)",
    )
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
    preprocessor = ChunkedDatasetPreprocessor(
        dataset_name=args.dataset,
        raw_dir=args.raw_dir,
        output_dir=args.output_dir,
        chunk_size=args.chunk_size,
        scenario=args.scenario,
    )
    preprocessor.process_all(max_chunks_per_file=args.max_chunks)


if __name__ == "__main__":
    main()
