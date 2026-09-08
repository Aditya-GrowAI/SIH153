"""
Real-time inference predictor for AEGIS-FORECAST.

Consumes exported model artifact bundles (weights, preprocessor, metadata) to provide
sub-millisecond next-state attack forecasting and risk scoring.
Requires ZERO training code or raw dataset files at runtime.
"""

from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any, Dict, List, Optional, Union

import joblib
import numpy as np
import pandas as pd
import torch

from ml.features.feature_pipeline import FeaturePipeline
from ml.models.lstm.lstm_model import LSTMForecaster

logger = logging.getLogger(__name__)

# Severity weighting for risk calculation
STAGE_SEVERITY: dict[str, float] = {
    "NORMAL": 0.0,
    "RECONNAISSANCE": 20.0,
    "INITIAL_ACCESS": 35.0,
    "EXECUTION": 50.0,
    "PERSISTENCE": 60.0,
    "PRIVILEGE_ESCALATION": 70.0,
    "CREDENTIAL_ACCESS": 75.0,
    "DISCOVERY": 40.0,
    "LATERAL_MOVEMENT": 80.0,
    "COMMAND_AND_CONTROL": 85.0,
    "COLLECTION": 65.0,
    "EXFILTRATION": 90.0,
    "IMPACT": 100.0,
    "UNKNOWN": 10.0,
}


class AegisPredictor:
    """
    Lightweight, production-grade inference engine.
    """

    def __init__(self, model_dir: str | Path) -> None:
        self.model_dir = Path(model_dir)
        self._load_artifacts()

    def _load_artifacts(self) -> None:
        if not self.model_dir.exists():
            raise FileNotFoundError(f"Model directory not found: {self.model_dir}")

        meta_path = self.model_dir / "model_metadata.json"
        if not meta_path.exists():
            raise FileNotFoundError(f"Metadata not found in {self.model_dir}")

        with open(meta_path, "r", encoding="utf-8") as f:
            self.metadata = json.load(f)

        # 1. Load Preprocessor
        preprocessor_path = self.model_dir / "preprocessor.joblib"
        self.pipeline: FeaturePipeline = FeaturePipeline.load(preprocessor_path)

        # 2. Load Model
        self.model_type = self.metadata.get("model_type", "pytorch_lstm")
        if self.model_type == "pytorch_lstm":
            weights_path = self.model_dir / "model.pt"
            checkpoint = torch.load(weights_path, map_location="cpu")
            self.model = LSTMForecaster(
                input_size=checkpoint.get("input_size", self.pipeline.num_features),
                hidden_size=checkpoint.get("hidden_size", 128),
                num_layers=checkpoint.get("num_layers", 2),
                num_classes=checkpoint.get("num_classes", self.pipeline.num_classes),
                forecast_horizon=checkpoint.get("forecast_horizon", 1),
            )
            self.model.load_state_dict(checkpoint["model_state_dict"])
            self.model.eval()
        else:
            weights_path = self.model_dir / "model.joblib"
            self.model = joblib.load(weights_path)

        logger.info(
            "Loaded model %s (%s) from %s",
            self.metadata.get("model_name"),
            self.model_type,
            self.model_dir,
        )

    def _calculate_risk(self, stage_probs: dict[str, float]) -> tuple[float, str]:
        """Calculates expected severity risk score (0-100) and discrete level."""
        score = sum(stage_probs.get(st, 0.0) * sev for st, sev in STAGE_SEVERITY.items())
        score = float(np.clip(score, 0.0, 100.0))

        if score < 25.0:
            level = "LOW"
        elif score < 60.0:
            level = "MEDIUM"
        elif score < 85.0:
            level = "HIGH"
        else:
            level = "CRITICAL"
        return round(score, 2), level

    def predict_window(
        self, flows: Union[List[Dict[str, Any]], pd.DataFrame]
    ) -> Dict[str, Any]:
        """
        Predicts next attack stage and trajectory given a sequence window of flows.
        """
        df = pd.DataFrame(flows) if isinstance(flows, list) else flows.copy()
        if len(df) == 0:
            raise ValueError("Input flow window is empty")

        # Transform features using identical preprocessing
        features = self.pipeline.transform(df)  # (W, D)
        lookback_len = len(features)

        if self.model_type == "pytorch_lstm":
            x_tensor = torch.as_tensor(features, dtype=torch.float32).unsqueeze(0)  # (1, W, D)
            with torch.no_grad():
                probs_next, probs_horizon = self.model.predict_proba(x_tensor)
                next_probs_np = probs_next[0].cpu().numpy()
                horizon_probs_np = probs_horizon[0].cpu().numpy()  # (H, Num_Classes)
        else:
            x_flat = features.reshape(1, -1)
            next_probs_np = self.model.predict_proba(x_flat)[0]
            horizon_probs_np = np.expand_dims(next_probs_np, axis=0)

        # Decode predictions
        next_class_id = int(np.argmax(next_probs_np))
        predicted_stage = self.pipeline.id_to_stage.get(next_class_id, "UNKNOWN")
        confidence = float(next_probs_np[next_class_id])

        # Stage probabilities mapping
        stage_probs = {
            self.pipeline.id_to_stage.get(idx, f"CLASS_{idx}"): float(prob)
            for idx, prob in enumerate(next_probs_np)
        }

        # Multi-step trajectory
        trajectory = []
        for step_idx, step_probs in enumerate(horizon_probs_np):
            step_class_id = int(np.argmax(step_probs))
            trajectory.append({
                "step": step_idx + 1,
                "predicted_stage": self.pipeline.id_to_stage.get(step_class_id, "UNKNOWN"),
                "confidence": round(float(step_probs[step_class_id]), 4),
            })

        risk_score, risk_level = self._calculate_risk(stage_probs)

        # Estimated lead time in seconds (e.g. 60s per window step)
        lead_time_seconds = max(60 * len(trajectory), 60) if predicted_stage != "NORMAL" else 0

        return {
            "predicted_stage": predicted_stage,
            "confidence": round(confidence, 4),
            "probabilities": {k: round(v, 4) for k, v in stage_probs.items() if v > 0.001},
            "trajectory": trajectory,
            "risk_score": risk_score,
            "risk_level": risk_level,
            "lead_time_seconds": lead_time_seconds,
            "window_size": lookback_len,
        }
