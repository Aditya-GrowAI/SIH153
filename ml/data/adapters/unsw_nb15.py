"""
UNSW-NB15 dataset adapter.

The UNSW-NB15 dataset contains ~2.5 M records across four CSV files plus
pre-split training/testing sets.  It provides 49 features including 9
attack categories: Fuzzers, Analysis, Backdoors, DoS, Exploits, Generic,
Reconnaissance, Shellcode, Worms.

Key source columns used for normalisation:
    srcip, sport, dstip, dsport, proto, dur, spkts, dpkts,
    sbytes, dbytes, state, stime, ltime, attack_cat, label

Reference: https://research.unsw.edu.au/projects/unsw-nb15-dataset
"""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Optional

import pandas as pd

from ml.data.adapters.base import DatasetAdapter
from ml.data.schema import DatasetMetadata, compute_derived_fields, enforce_schema

logger = logging.getLogger(__name__)

# ── Column mapping ──────────────────────────────────────────────────

_COLUMN_MAP: dict[str, str] = {
    "srcip": "src_ip",
    "sport": "src_port",
    "dstip": "dst_ip",
    "dsport": "dst_port",
    "proto": "protocol",
    "dur": "duration",
    "state": "connection_state",
    "stime": "timestamp",
    "attack_cat": "attack_category",
    "label": "label",
}

# ── Attack category normalisation ───────────────────────────────────

_ATTACK_CAT_MAP: dict[str, str] = {
    "normal": "Normal",
    "fuzzers": "Fuzzers",
    "analysis": "Analysis",
    "backdoor": "Backdoors",
    "backdoors": "Backdoors",
    "dos": "DoS",
    "exploits": "Exploits",
    "generic": "Generic",
    "reconnaissance": "Reconnaissance",
    "shellcode": "Shellcode",
    "worms": "Worms",
}


def _normalize_attack_cat(raw: str) -> str:
    if not isinstance(raw, str):
        return "Normal"
    key = raw.strip().lower()
    if key in ("", " ", "nan", "none"):
        return "Normal"
    return _ATTACK_CAT_MAP.get(key, raw.strip().title())


# ── Adapter ─────────────────────────────────────────────────────────

class UNSWNB15Adapter(DatasetAdapter):
    """Adapter for the UNSW-NB15 intrusion detection dataset."""

    def __init__(
        self,
        data_dir: str | Path = "data/raw/unsw_nb15",
        scenario: Optional[str] = None,
    ) -> None:
        super().__init__(data_dir, scenario)

    # ── discovery ────────────────────────────────────────────────────

    def _find_files(self) -> list[Path]:
        self._assert_available()
        # Look for the standard file naming patterns
        patterns = [
            "UNSW-NB15_*.csv",
            "UNSW_NB15_*.csv",
            "*.csv",
        ]
        files: list[Path] = []
        seen: set[Path] = set()
        for pat in patterns:
            for f in sorted(self.data_dir.glob(pat)):
                real = f.resolve()
                if real not in seen:
                    seen.add(real)
                    files.append(f)
        # Exclude the features-description file
        files = [
            f for f in files
            if "features" not in f.name.lower()
            and "list_events" not in f.name.lower()
            and "gt" not in f.name.lower()
        ]
        if not files:
            raise FileNotFoundError(
                f"No CSV data files found in {self.data_dir}.\n"
                f"Download the UNSW-NB15 dataset and place CSV files here."
            )
        return files

    # ── load ─────────────────────────────────────────────────────────

    def load(self) -> pd.DataFrame:
        files = self._find_files()
        frames: list[pd.DataFrame] = []
        for fpath in files:
            logger.info("Loading UNSW-NB15 file: %s", fpath.name)
            df = pd.read_csv(fpath, low_memory=False, on_bad_lines="warn")
            df.columns = df.columns.str.strip().str.lower()
            df["_source_file"] = fpath.name
            frames.append(df)

        combined = pd.concat(frames, ignore_index=True)
        logger.info("UNSW-NB15 raw: %d rows × %d cols", *combined.shape)
        return combined

    # ── normalize ────────────────────────────────────────────────────

    def normalize(self, df: Optional[pd.DataFrame] = None) -> pd.DataFrame:
        if df is None:
            df = self.load()

        out = pd.DataFrame()

        # Direct column mappings
        for src_col, dst_col in _COLUMN_MAP.items():
            if src_col in df.columns:
                out[dst_col] = df[src_col]
            else:
                out[dst_col] = pd.NA

        # Timestamp — stime is a UNIX epoch
        if "timestamp" in out.columns:
            out["timestamp"] = pd.to_datetime(
                pd.to_numeric(out["timestamp"], errors="coerce"),
                unit="s",
                errors="coerce",
            )

        # Packets = spkts + dpkts
        spkts = pd.to_numeric(df.get("spkts", 0), errors="coerce").fillna(0)
        dpkts = pd.to_numeric(df.get("dpkts", 0), errors="coerce").fillna(0)
        out["packets"] = (spkts + dpkts).astype("Int64")

        # Bytes = sbytes + dbytes
        sbytes = pd.to_numeric(df.get("sbytes", 0), errors="coerce").fillna(0)
        dbytes = pd.to_numeric(df.get("dbytes", 0), errors="coerce").fillna(0)
        out["bytes"] = (sbytes + dbytes).astype("Int64")

        # Numeric coercion
        for col in ("duration", "src_port", "dst_port"):
            if col in out.columns:
                out[col] = pd.to_numeric(out[col], errors="coerce")

        # Protocol → lowercase
        if "protocol" in out.columns:
            out["protocol"] = out["protocol"].astype(str).str.strip().str.lower()

        # Attack category normalisation
        if "attack_category" in out.columns:
            out["attack_category"] = (
                out["attack_category"].fillna("Normal").apply(_normalize_attack_cat)
            )
        # For rows with label == 0, force Normal
        if "label" in out.columns:
            normal_mask = pd.to_numeric(out["label"], errors="coerce") == 0
            out.loc[normal_mask, "attack_category"] = "Normal"
            # Convert binary label to readable string
            out["label"] = out["label"].apply(
                lambda x: "Normal" if str(x).strip() == "0" else "Attack"
            )

        # Scenario — use source filename
        out["scenario"] = df.get("_source_file", pd.NA)

        # attack_stage — set by AttackStateMapper later
        out["attack_stage"] = pd.NA

        out = enforce_schema(out)
        out = compute_derived_fields(out)
        return out

    # ── metadata ─────────────────────────────────────────────────────

    def get_metadata(self) -> DatasetMetadata:
        df = self._normalized_df
        if df is None:
            df = self.load_and_normalize()

        time_range = None
        if "timestamp" in df.columns and df["timestamp"].notna().any():
            time_range = (
                str(df["timestamp"].min()),
                str(df["timestamp"].max()),
            )

        label_dist = {}
        if "attack_category" in df.columns:
            label_dist = df["attack_category"].value_counts().to_dict()

        return DatasetMetadata(
            name="UNSW-NB15",
            source_path=str(self.data_dir),
            row_count=len(df),
            column_count=len(df.columns),
            time_range=time_range,
            label_distribution=label_dist,
            missing_fields=[
                c for c in ("timestamp", "src_ip", "dst_ip", "protocol")
                if c in df.columns and df[c].isna().all()
            ],
        )
