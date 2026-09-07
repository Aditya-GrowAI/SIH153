"""
Normalized network-flow schema for AEGIS-FORECAST.

All dataset adapters convert source-specific formats into this common
representation.  Missing fields are represented as None / NaN — never
fabricated.

The canonical column order is defined in ``SCHEMA_COLUMNS``.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum
from typing import Optional

import pandas as pd


# ── Attack-stage vocabulary ──────────────────────────────────────────

class AttackStage(str, Enum):
    """Abstract attack-stage labels aligned with MITRE ATT&CK tactics."""

    NORMAL = "NORMAL"
    RECONNAISSANCE = "RECONNAISSANCE"
    INITIAL_ACCESS = "INITIAL_ACCESS"
    EXECUTION = "EXECUTION"
    PERSISTENCE = "PERSISTENCE"
    PRIVILEGE_ESCALATION = "PRIVILEGE_ESCALATION"
    CREDENTIAL_ACCESS = "CREDENTIAL_ACCESS"
    DISCOVERY = "DISCOVERY"
    LATERAL_MOVEMENT = "LATERAL_MOVEMENT"
    COMMAND_AND_CONTROL = "COMMAND_AND_CONTROL"
    COLLECTION = "COLLECTION"
    EXFILTRATION = "EXFILTRATION"
    IMPACT = "IMPACT"
    UNKNOWN = "UNKNOWN"


# ── Schema column definitions ────────────────────────────────────────

SCHEMA_COLUMNS: list[str] = [
    "timestamp",          # datetime64[ns]  — flow start time
    "src_ip",             # str             — source IP address
    "dst_ip",             # str             — destination IP address
    "src_port",           # Int64 (nullable) — source port
    "dst_port",           # Int64 (nullable) — destination port
    "protocol",           # str             — tcp / udp / icmp / …
    "duration",           # float64         — flow duration in seconds
    "packets",            # Int64 (nullable) — total packet count
    "bytes",              # Int64 (nullable) — total byte count
    "flow_rate",          # float64         — bytes / duration
    "packet_rate",        # float64         — packets / duration
    "connection_state",   # str             — e.g. CON, FIN, RST, …
    "label",              # str             — original dataset label
    "scenario",           # str             — scenario / capture id
    "attack_category",    # str             — normalised attack type
    "attack_stage",       # str (AttackStage) — mapped abstract stage
]

# Expected dtypes for type-safe conversion
SCHEMA_DTYPES: dict[str, str] = {
    "timestamp": "datetime64[ns]",
    "src_ip": "string",
    "dst_ip": "string",
    "src_port": "Int64",
    "dst_port": "Int64",
    "protocol": "string",
    "duration": "float64",
    "packets": "Int64",
    "bytes": "Int64",
    "flow_rate": "float64",
    "packet_rate": "float64",
    "connection_state": "string",
    "label": "string",
    "scenario": "string",
    "attack_category": "string",
    "attack_stage": "string",
}


# ── Helper dataclass ────────────────────────────────────────────────

@dataclass
class DatasetMetadata:
    """Lightweight metadata about a loaded dataset."""

    name: str
    source_path: str
    row_count: int
    column_count: int
    time_range: Optional[tuple[str, str]] = None
    scenarios: list[str] = field(default_factory=list)
    label_distribution: dict[str, int] = field(default_factory=dict)
    missing_fields: list[str] = field(default_factory=list)


# ── Schema enforcement ──────────────────────────────────────────────

def enforce_schema(df: pd.DataFrame) -> pd.DataFrame:
    """
    Ensure *df* contains exactly the canonical columns in the correct
    order.  Missing columns are added as NA; extra columns are dropped.

    Column dtypes are coerced where safe.  Returns a new DataFrame.
    """
    out = pd.DataFrame()
    for col in SCHEMA_COLUMNS:
        if col in df.columns:
            out[col] = df[col]
        else:
            out[col] = pd.NA
    # Type coercion — best-effort, skip on failure
    for col, dtype in SCHEMA_DTYPES.items():
        if col in out.columns:
            try:
                if dtype == "datetime64[ns]":
                    out[col] = pd.to_datetime(out[col], errors="coerce")
                else:
                    out[col] = out[col].astype(dtype)
            except (ValueError, TypeError):
                pass  # leave as-is if coercion fails
    return out


def compute_derived_fields(df: pd.DataFrame) -> pd.DataFrame:
    """
    Compute ``flow_rate`` and ``packet_rate`` from raw fields when they
    are missing and the necessary inputs are present.
    """
    if "flow_rate" in df.columns and "bytes" in df.columns and "duration" in df.columns:
        mask = df["flow_rate"].isna() & df["duration"].notna() & (df["duration"] > 0)
        df.loc[mask, "flow_rate"] = (
            df.loc[mask, "bytes"].astype(float) / df.loc[mask, "duration"]
        )
    if "packet_rate" in df.columns and "packets" in df.columns and "duration" in df.columns:
        mask = df["packet_rate"].isna() & df["duration"].notna() & (df["duration"] > 0)
        df.loc[mask, "packet_rate"] = (
            df.loc[mask, "packets"].astype(float) / df.loc[mask, "duration"]
        )
    return df
