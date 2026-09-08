"""
CTU-13 dataset adapter.

The CTU-13 dataset contains 13 scenarios of botnet traffic captured at CTU
University in 2011.  Each scenario is stored as a ``.binetflow`` CSV file
with the following 15 columns:

    StartTime, Dur, Proto, SrcAddr, Sport, Dir, DstAddr, Dport,
    State, sTos, dTos, TotPkts, TotBytes, SrcBytes, Label

Labels contain strings like:
  - ``flow=From-Botnet``  / ``flow=To-Botnet``  → Botnet
  - ``flow=From-Normal``  / ``flow=To-Normal``  → Normal
  - ``flow=Background``                         → Background

Reference: https://www.stratosphereips.org/datasets-ctu13
"""

from __future__ import annotations

import logging
import re
from pathlib import Path
from typing import Optional

import pandas as pd

from ml.data.adapters.base import DatasetAdapter
from ml.data.schema import DatasetMetadata, compute_derived_fields, enforce_schema

logger = logging.getLogger(__name__)

# ── Column mapping ──────────────────────────────────────────────────

CTU13_COLUMNS = [
    "StartTime", "Dur", "Proto", "SrcAddr", "Sport", "Dir",
    "DstAddr", "Dport", "State", "sTos", "dTos",
    "TotPkts", "TotBytes", "SrcBytes", "Label",
]

# Map CTU-13 names → normalized schema names
_COLUMN_MAP: dict[str, str] = {
    "StartTime": "timestamp",
    "Dur": "duration",
    "Proto": "protocol",
    "SrcAddr": "src_ip",
    "Sport": "src_port",
    "DstAddr": "dst_ip",
    "Dport": "dst_port",
    "State": "connection_state",
    "TotPkts": "packets",
    "TotBytes": "bytes",
    "Label": "label",
}


# ── Label parsing helpers ───────────────────────────────────────────

def _parse_label(raw_label: str) -> str:
    """
    Collapse verbose CTU-13 labels to one of:
    ``Botnet``, ``Normal``, ``Background``.
    """
    if not isinstance(raw_label, str):
        return "Unknown"
    lowered = raw_label.strip().lower()
    if "botnet" in lowered:
        return "Botnet"
    if "normal" in lowered:
        return "Normal"
    if "background" in lowered:
        return "Background"
    return "Unknown"


def _extract_botnet_name(raw_label: str) -> str:
    """Try to extract the specific malware name from the label string."""
    if not isinstance(raw_label, str):
        return ""
    # Pattern examples: "Botnet-V44-UDP-DNS", "Botnet-V43-TCP"
    match = re.search(r"(Botnet[\w\-]*)", raw_label, re.IGNORECASE)
    return match.group(1) if match else ""


# ── Adapter ─────────────────────────────────────────────────────────

class CTU13Adapter(DatasetAdapter):
    """Adapter for the CTU-13 botnet dataset."""

    def __init__(
        self,
        data_dir: str | Path = "data/raw/ctu13",
        scenario: Optional[str] = None,
    ) -> None:
        super().__init__(data_dir, scenario)

    # ── discovery ────────────────────────────────────────────────────

    def _find_files(self) -> list[Path]:
        """Return sorted list of binetflow / CSV files in the data dir."""
        self._assert_available()
        patterns = ["*.binetflow", "*.csv"]
        files: list[Path] = []
        for pat in patterns:
            files.extend(sorted(self.data_dir.glob(pat)))
        if not files:
            raise FileNotFoundError(
                f"No .binetflow or .csv files found in {self.data_dir}.\n"
                f"Download the CTU-13 dataset and place scenario files here."
            )
        return files

    def _pick_scenario_file(self, files: list[Path]) -> list[Path]:
        """If a specific scenario is requested, filter to matching files."""
        if self.scenario is None:
            return files
        pattern = self.scenario.lower()
        matched = [f for f in files if pattern in f.name.lower()]
        if not matched:
            available = [f.name for f in files]
            raise FileNotFoundError(
                f"Scenario '{self.scenario}' not found.\n"
                f"Available files: {available}"
            )
        return matched

    # ── load ─────────────────────────────────────────────────────────

    def load(self) -> pd.DataFrame:
        files = self._pick_scenario_file(self._find_files())
        frames: list[pd.DataFrame] = []
        for fpath in files:
            logger.info("Loading CTU-13 file: %s", fpath.name)
            df = pd.read_csv(
                fpath,
                sep=",",
                skipinitialspace=True,
                low_memory=False,
                on_bad_lines="warn",
            )
            # Trim whitespace from column names
            df.columns = df.columns.str.strip()
            # Tag with scenario id derived from filename
            df["_scenario_file"] = fpath.stem
            frames.append(df)

        combined = pd.concat(frames, ignore_index=True)
        logger.info("CTU-13 raw: %d rows × %d cols", *combined.shape)
        return combined

    # ── normalize ────────────────────────────────────────────────────

    def normalize(self, df: Optional[pd.DataFrame] = None) -> pd.DataFrame:
        if df is None:
            df = self.load()

        out = pd.DataFrame()

        # Direct mappings
        for src_col, dst_col in _COLUMN_MAP.items():
            if src_col in df.columns:
                out[dst_col] = df[src_col]
            else:
                out[dst_col] = pd.NA

        # Timestamp parsing — CTU-13 format: "2011/08/10 09:46:53.047277"
        if "timestamp" in out.columns:
            out["timestamp"] = pd.to_datetime(
                out["timestamp"], format="mixed", errors="coerce"
            )

        # Numeric coercion
        for col in ("duration", "packets", "bytes", "src_port", "dst_port"):
            if col in out.columns:
                out[col] = pd.to_numeric(out[col], errors="coerce")

        # Protocol → lowercase string
        if "protocol" in out.columns:
            out["protocol"] = out["protocol"].astype(str).str.strip().str.lower()

        # Scenario
        out["scenario"] = df.get("_scenario_file", pd.NA)

        # Label parsing
        if "label" in out.columns:
            raw_labels = out["label"].fillna("").astype(str)
            out["attack_category"] = raw_labels.apply(_parse_label)
        else:
            out["attack_category"] = "Unknown"

        # SrcBytes as extra context (kept for feature engineering)
        if "SrcBytes" in df.columns:
            out["src_bytes"] = pd.to_numeric(df["SrcBytes"], errors="coerce")

        # attack_stage will be set by AttackStateMapper — leave empty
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
            name="CTU-13",
            source_path=str(self.data_dir),
            row_count=len(df),
            column_count=len(df.columns),
            time_range=time_range,
            scenarios=sorted(df["scenario"].dropna().unique().tolist())
            if "scenario" in df.columns
            else [],
            label_distribution=label_dist,
            missing_fields=[
                c for c in ("timestamp", "src_ip", "dst_ip", "protocol")
                if c in df.columns and df[c].isna().all()
            ],
        )
