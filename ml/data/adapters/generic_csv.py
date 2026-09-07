"""
Generic CSV adapter for user-provided network flow data.

Attempts to auto-detect common column-name variants (e.g. ``source_ip``,
``src_ip``, ``srcip``, ``source_address``) and map them to the canonical
schema.  Users can also pass an explicit ``column_map`` dict to override
detection.
"""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Optional

import pandas as pd

from ml.data.adapters.base import DatasetAdapter
from ml.data.schema import DatasetMetadata

logger = logging.getLogger(__name__)

# ── Fuzzy alias table ───────────────────────────────────────────────
# Each schema column → list of common alternative names (lowercase).

_ALIASES: dict[str, list[str]] = {
    "timestamp": [
        "timestamp", "time", "start_time", "starttime", "stime",
        "start", "datetime", "date_time", "flow_start",
    ],
    "src_ip": [
        "src_ip", "srcip", "source_ip", "source_address",
        "srcaddr", "src_addr", "sa",
    ],
    "dst_ip": [
        "dst_ip", "dstip", "dest_ip", "destination_ip",
        "destination_address", "dstaddr", "dst_addr", "da",
    ],
    "src_port": [
        "src_port", "sport", "source_port", "srcport", "sp",
    ],
    "dst_port": [
        "dst_port", "dport", "dsport", "dest_port",
        "destination_port", "dstport", "dp",
    ],
    "protocol": [
        "protocol", "proto", "ip_protocol",
    ],
    "duration": [
        "duration", "dur", "flow_duration",
    ],
    "packets": [
        "packets", "totpkts", "total_packets", "pkt_count",
        "tot_pkts", "pkts",
    ],
    "bytes": [
        "bytes", "totbytes", "total_bytes", "byte_count",
        "tot_bytes", "nbytes",
    ],
    "connection_state": [
        "connection_state", "state", "conn_state", "tcp_state",
    ],
    "label": [
        "label", "class", "target", "attack", "is_attack",
    ],
    "attack_category": [
        "attack_category", "attack_cat", "category", "attack_type",
    ],
}


def _auto_detect_columns(df_columns: list[str]) -> dict[str, str]:
    """
    Return a mapping ``{source_column → schema_column}`` using fuzzy
    alias matching.  Only returns matches found; unmatched columns are
    skipped.
    """
    lower_to_orig = {c.lower().strip(): c for c in df_columns}
    mapping: dict[str, str] = {}
    used: set[str] = set()

    for schema_col, aliases in _ALIASES.items():
        for alias in aliases:
            if alias in lower_to_orig and alias not in used:
                mapping[lower_to_orig[alias]] = schema_col
                used.add(alias)
                break
    return mapping


# ── Adapter ─────────────────────────────────────────────────────────

class GenericCSVAdapter(DatasetAdapter):
    """
    Adapter for arbitrary CSV files containing network flow data.

    Parameters
    ----------
    data_dir : path to the CSV file (single file) or directory.
    column_map : optional explicit ``{source_col: schema_col}`` mapping.
    """

    def __init__(
        self,
        data_dir: str | Path,
        scenario: Optional[str] = None,
        column_map: Optional[dict[str, str]] = None,
        separator: str = ",",
    ) -> None:
        super().__init__(data_dir, scenario)
        self.column_map = column_map
        self.separator = separator

    # ── discovery ────────────────────────────────────────────────────

    def _resolve_path(self) -> list[Path]:
        p = self.data_dir
        if p.is_file():
            return [p]
        self._assert_available()
        files = sorted(p.glob("*.csv"))
        if not files:
            raise FileNotFoundError(f"No CSV files found in {p}")
        return files

    # ── load ─────────────────────────────────────────────────────────

    def load(self) -> pd.DataFrame:
        files = self._resolve_path()
        frames: list[pd.DataFrame] = []
        for fpath in files:
            logger.info("Loading CSV: %s", fpath.name)
            df = pd.read_csv(
                fpath, sep=self.separator, low_memory=False,
                on_bad_lines="warn",
            )
            df["_source_file"] = fpath.name
            frames.append(df)
        return pd.concat(frames, ignore_index=True)

    # ── normalize ────────────────────────────────────────────────────

    def normalize(self, df: Optional[pd.DataFrame] = None) -> pd.DataFrame:
        if df is None:
            df = self.load()

        # Determine column mapping
        if self.column_map:
            cmap = self.column_map
        else:
            cmap = _auto_detect_columns(list(df.columns))
            logger.info("Auto-detected column mapping: %s", cmap)

        out = pd.DataFrame()
        for src_col, dst_col in cmap.items():
            if src_col in df.columns:
                out[dst_col] = df[src_col]

        # Best-effort timestamp parsing
        if "timestamp" in out.columns:
            out["timestamp"] = pd.to_datetime(out["timestamp"], errors="coerce")

        # Numeric coercion for known numeric columns
        for col in ("duration", "packets", "bytes", "src_port", "dst_port"):
            if col in out.columns:
                out[col] = pd.to_numeric(out[col], errors="coerce")

        # Protocol lowercase
        if "protocol" in out.columns:
            out["protocol"] = out["protocol"].astype(str).str.strip().str.lower()

        out["scenario"] = df.get("_source_file", pd.NA)
        out["attack_stage"] = pd.NA

        return out

    # ── metadata ─────────────────────────────────────────────────────

    def get_metadata(self) -> DatasetMetadata:
        df = self._normalized_df
        if df is None:
            df = self.load_and_normalize()

        return DatasetMetadata(
            name="GenericCSV",
            source_path=str(self.data_dir),
            row_count=len(df),
            column_count=len(df.columns),
            label_distribution=(
                df["attack_category"].value_counts().to_dict()
                if "attack_category" in df.columns
                else {}
            ),
        )
