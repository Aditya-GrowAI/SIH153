"""
Unified Feature Pipeline for AEGIS-FORECAST.

Shared identically between offline model training and real-time inference.
Ensures zero train-serve feature skew by encapsulating:
  1. Numerical transformations (log-scale compression, derived rates, scaling)
  2. Protocol and port categorical feature encodings
  3. Attack stage target encoding and reverse mapping
"""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Any, Optional, Sequence

import joblib
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler

from ml.data.schema import AttackStage

logger = logging.getLogger(__name__)

# Standard protocols recognized
PROTOCOLS = ["tcp", "udp", "icmp", "other"]

# Common attack / infrastructure ports monitored
SENSITIVE_PORTS = [21, 22, 23, 25, 53, 80, 110, 143, 443, 445, 3389, 8080]

# Canonical attack stages ordering for consistent indexing
STAGE_ORDER = [
    AttackStage.NORMAL.value,
    AttackStage.RECONNAISSANCE.value,
    AttackStage.INITIAL_ACCESS.value,
    AttackStage.EXECUTION.value,
    AttackStage.PERSISTENCE.value,
    AttackStage.PRIVILEGE_ESCALATION.value,
    AttackStage.CREDENTIAL_ACCESS.value,
    AttackStage.DISCOVERY.value,
    AttackStage.LATERAL_MOVEMENT.value,
    AttackStage.COMMAND_AND_CONTROL.value,
    AttackStage.COLLECTION.value,
    AttackStage.EXFILTRATION.value,
    AttackStage.IMPACT.value,
    AttackStage.UNKNOWN.value,
]


class FeaturePipeline:
    """
    Stateful preprocessor and feature extraction pipeline.
    
    Fit on training flows, saved as an artifact, and loaded during inference.
    """

    def __init__(self, scaler: Optional[StandardScaler] = None) -> None:
        self.scaler = scaler or StandardScaler()
        self.is_fitted = False
        self.feature_names_: list[str] = []
        
        # Target label mapping
        self.stage_to_id: dict[str, int] = {
            stage: idx for idx, stage in enumerate(STAGE_ORDER)
        }
        self.id_to_stage: dict[int, str] = {
            idx: stage for stage, idx in self.stage_to_id.items()
        }

    def _extract_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Extract numerical and engineered features from raw / canonical flows.
        """
        feats = pd.DataFrame(index=df.index)

        # 1. Base Numerical Metrics (with safe fill and positive clipping)
        duration = pd.to_numeric(df.get("duration", 0), errors="coerce").fillna(0.0).clip(lower=0.0)
        packets = pd.to_numeric(df.get("packets", 0), errors="coerce").fillna(0.0).clip(lower=0.0)
        bytes_cnt = pd.to_numeric(df.get("bytes", 0), errors="coerce").fillna(0.0).clip(lower=0.0)

        # 2. Flow and Packet Rates
        safe_dur = duration.replace(0.0, 1e-4)
        flow_rate = bytes_cnt / safe_dur
        packet_rate = packets / safe_dur

        # 3. Log Transforms (stabilizes variance of network power-law distributions)
        feats["duration_log"] = np.log1p(duration)
        feats["packets_log"] = np.log1p(packets)
        feats["bytes_log"] = np.log1p(bytes_cnt)
        feats["flow_rate_log"] = np.log1p(flow_rate)
        feats["packet_rate_log"] = np.log1p(packet_rate)

        # 4. Average Packet Size
        safe_pkts = packets.replace(0.0, 1.0)
        feats["avg_packet_size_log"] = np.log1p(bytes_cnt / safe_pkts)

        # 5. Protocol One-Hot Encoding
        proto_series = df.get("protocol", "other").fillna("other").astype(str).str.lower()
        for proto in ["tcp", "udp", "icmp"]:
            feats[f"proto_{proto}"] = (proto_series == proto).astype(float)
        feats["proto_other"] = (~proto_series.isin(["tcp", "udp", "icmp"])).astype(float)

        # 6. Port Categorization & Indicators
        src_port = pd.to_numeric(df.get("src_port", 0), errors="coerce").fillna(0)
        dst_port = pd.to_numeric(df.get("dst_port", 0), errors="coerce").fillna(0)

        feats["src_port_is_ephemeral"] = (src_port >= 1024).astype(float)
        feats["dst_port_is_wellknown"] = (dst_port < 1024).astype(float)

        for port in SENSITIVE_PORTS:
            feats[f"dst_port_{port}"] = (dst_port == port).astype(float)

        return feats

    def fit(self, df: pd.DataFrame) -> "FeaturePipeline":
        """Fit scaler on training data features."""
        feats = self._extract_features(df)
        self.feature_names_ = list(feats.columns)
        self.scaler.fit(feats.values)
        self.is_fitted = True
        logger.info("FeaturePipeline fitted with %d features.", len(self.feature_names_))
        return self

    def transform(self, df: pd.DataFrame) -> np.ndarray:
        """Transform input flows into normalized feature matrix."""
        if not self.is_fitted:
            raise RuntimeError("FeaturePipeline must be fitted before calling transform().")
        feats = self._extract_features(df)
        
        # Ensure exact feature alignment
        for col in self.feature_names_:
            if col not in feats.columns:
                feats[col] = 0.0
        feats = feats[self.feature_names_]
        
        scaled = self.scaler.transform(feats.values)
        return scaled.astype(np.float32)

    def fit_transform(self, df: pd.DataFrame) -> np.ndarray:
        """Fit and transform in one step."""
        return self.fit(df).transform(df)

    def encode_labels(self, stages: Sequence[Any]) -> np.ndarray:
        """Convert AttackStage strings/enums to integer class indices."""
        encoded = []
        unknown_id = self.stage_to_id[AttackStage.UNKNOWN.value]
        for stage in stages:
            s_str = str(stage.value if isinstance(stage, AttackStage) else stage).upper().strip()
            encoded.append(self.stage_to_id.get(s_str, unknown_id))
        return np.array(encoded, dtype=np.int64)

    def decode_labels(self, ids: Sequence[int]) -> list[str]:
        """Convert class indices back to AttackStage strings."""
        return [self.id_to_stage.get(int(i), AttackStage.UNKNOWN.value) for i in ids]

    @property
    def num_classes(self) -> int:
        return len(self.stage_to_id)

    @property
    def num_features(self) -> int:
        return len(self.feature_names_)

    def save(self, path: str | Path) -> None:
        """Save fitted pipeline artifact to disk."""
        p = Path(path)
        p.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump(self, p)
        logger.info("Saved FeaturePipeline artifact to %s", p)

    @classmethod
    def load(cls, path: str | Path) -> "FeaturePipeline":
        """Load fitted pipeline artifact from disk."""
        p = Path(path)
        if not p.exists():
            raise FileNotFoundError(f"FeaturePipeline artifact not found at {p}")
        obj = joblib.load(p)
        if not isinstance(obj, FeaturePipeline):
            raise TypeError(f"Loaded object is {type(obj)}, expected FeaturePipeline")
        return obj
