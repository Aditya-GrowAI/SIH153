"""
AEGIS-FORECAST — Data Preparation CLI

Usage::

    python scripts/prepare_data.py --dataset ctu13 [--scenario 1]
    python scripts/prepare_data.py --dataset unsw_nb15
    python scripts/prepare_data.py --dataset generic --path data/raw/my.csv

Loads raw data, normalises it to the canonical schema, runs validation,
applies the attack-state mapper, and saves outputs.
"""

from __future__ import annotations

import argparse
import json
import logging
import sys
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from ml.data.adapters.registry import get_adapter, list_adapters
from ml.data.validation import DataValidator
from ml.features.attack_state_mapper import AttackStateMapper

logger = logging.getLogger(__name__)
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(message)s",
    datefmt="%H:%M:%S",
)

INTERIM_DIR = Path("data/interim")
REPORTS_DIR = Path("reports")


def prepare(
    dataset: str,
    path: str | None = None,
    scenario: str | None = None,
) -> None:
    """End-to-end data preparation pipeline."""

    # ── 1. Adapter ──────────────────────────────────────────────
    logger.info("=" * 60)
    logger.info("AEGIS-FORECAST — Data Preparation")
    logger.info("Dataset: %s  |  Scenario: %s", dataset, scenario or "all")
    logger.info("=" * 60)

    kwargs = {}
    if path:
        kwargs["data_dir"] = path

    try:
        adapter = get_adapter(dataset, scenario=scenario, **kwargs)
    except ValueError as e:
        logger.error(str(e))
        logger.info("Available adapters: %s", ", ".join(list_adapters()))
        return

    if not adapter.check_availability():
        logger.error(
            "\n╔══════════════════════════════════════════════════════════╗\n"
            "║  Dataset not found — awaiting user-provided dataset.    ║\n"
            "╚══════════════════════════════════════════════════════════╝\n"
            "\n"
            "Please download the dataset and place files in the expected\n"
            "directory.  See data/raw/README.md for instructions.\n"
        )
        return

    # ── 2. Load & Normalise ─────────────────────────────────────
    logger.info("Loading and normalising …")
    df = adapter.load_and_normalize()
    meta = adapter.get_metadata()
    logger.info(
        "Loaded: %d rows × %d cols  |  Time: %s → %s",
        meta.row_count, meta.column_count,
        meta.time_range[0] if meta.time_range else "?",
        meta.time_range[1] if meta.time_range else "?",
    )

    # ── 3. Validate ─────────────────────────────────────────────
    logger.info("Running data validation …")
    validator = DataValidator(df, name=meta.name)
    report = validator.run_all()

    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    report.to_json(REPORTS_DIR / "data_quality_report.json")
    report.to_markdown(REPORTS_DIR / "data_quality_report.md")
    logger.info("Validation: %s", "PASS" if report.passed else "ISSUES FOUND")

    # ── 4. Attack-stage mapping ─────────────────────────────────
    logger.info("Mapping attack stages …")
    mapper_name = dataset.lower().replace("-", "_")
    mapper = AttackStateMapper(dataset=mapper_name)

    col_to_map = "attack_category" if "attack_category" in df.columns else "label"
    stage_df = mapper.map_column(df[col_to_map])
    df["attack_stage"] = stage_df["attack_stage"]
    df["stage_confidence"] = stage_df["stage_confidence"]
    df["technique_id"] = stage_df["technique_id"]

    stage_dist = df["attack_stage"].value_counts()
    logger.info("Attack-stage distribution:\n%s", stage_dist.to_string())

    # ── 5. Save normalised output ───────────────────────────────
    INTERIM_DIR.mkdir(parents=True, exist_ok=True)
    out_name = f"{dataset}_normalised.parquet"
    out_path = INTERIM_DIR / out_name
    df.to_parquet(out_path, index=False)
    logger.info("Saved normalised data → %s  (%d rows)", out_path, len(df))

    # Also save metadata
    meta_path = INTERIM_DIR / f"{dataset}_metadata.json"
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump({
            "name": meta.name,
            "source_path": meta.source_path,
            "row_count": meta.row_count,
            "column_count": meta.column_count,
            "time_range": meta.time_range,
            "scenarios": meta.scenarios,
            "label_distribution": {str(k): int(v) for k, v in meta.label_distribution.items()},
            "stage_distribution": {str(k): int(v) for k, v in stage_dist.items()},
        }, f, indent=2, default=str)
    logger.info("Saved metadata → %s", meta_path)
    logger.info("Done.")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="AEGIS-FORECAST — Prepare & validate dataset",
    )
    parser.add_argument(
        "--dataset", required=True,
        help=f"Dataset name: {', '.join(list_adapters())}",
    )
    parser.add_argument("--path", default=None, help="Override data directory / file path")
    parser.add_argument("--scenario", default=None, help="Scenario filter (CTU-13)")
    args = parser.parse_args()
    prepare(args.dataset, args.path, args.scenario)


if __name__ == "__main__":
    main()
