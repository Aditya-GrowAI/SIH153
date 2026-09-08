"""
Model artifact exporter and packager for AEGIS-FORECAST.

Packages trained model weights, fitted preprocessor, label encodings, and metadata
into a self-contained portable directory (and zip file) ready for FastAPI serving.
"""

from __future__ import annotations

import json
import logging
import shutil
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Optional

import joblib
import torch
import torch.nn as nn

from ml.features.feature_pipeline import FeaturePipeline

logger = logging.getLogger(__name__)


class ModelArtifactExporter:
    """
    Exports trained forecasting models and preprocessing artifacts for serving.
    """

    @staticmethod
    def export(
        model: nn.Module | Any,
        pipeline: FeaturePipeline,
        output_dir: str | Path,
        model_name: str = "lstm_forecaster",
        metrics: Optional[Dict[str, float]] = None,
        config: Optional[Dict[str, Any]] = None,
        create_zip: bool = True,
    ) -> Path:
        out_path = Path(output_dir) / model_name
        out_path.mkdir(parents=True, exist_ok=True)

        # 1. Save Model Weights
        if isinstance(model, nn.Module):
            model_weights_path = out_path / "model.pt"
            torch.save(
                {
                    "model_state_dict": model.state_dict(),
                    "input_size": getattr(model, "input_size", pipeline.num_features),
                    "hidden_size": getattr(model, "hidden_size", 128),
                    "num_layers": getattr(model, "num_layers", 2),
                    "num_classes": getattr(model, "num_classes", pipeline.num_classes),
                    "forecast_horizon": getattr(model, "forecast_horizon", 1),
                },
                model_weights_path,
            )
            model_type = "pytorch_lstm"
        else:
            # Baseline scikit-learn / joblib model
            model_weights_path = out_path / "model.joblib"
            joblib.dump(model, model_weights_path)
            model_type = "sklearn_baseline"

        # 2. Save Fitted Feature Pipeline
        pipeline_path = out_path / "preprocessor.joblib"
        pipeline.save(pipeline_path)

        # 3. Save Metadata & Config
        metadata = {
            "model_name": model_name,
            "model_type": model_type,
            "exported_at": datetime.now(timezone.utc).isoformat(),
            "input_features": pipeline.feature_names_,
            "num_features": pipeline.num_features,
            "num_classes": pipeline.num_classes,
            "stage_mapping": pipeline.stage_to_id,
            "metrics": metrics or {},
            "config": config or {},
        }
        meta_path = out_path / "model_metadata.json"
        with open(meta_path, "w", encoding="utf-8") as f:
            json.dump(metadata, f, indent=2)

        logger.info("Successfully exported model artifact bundle to %s", out_path)

        # 4. Create convenient zip bundle for Colab/Kaggle download
        if create_zip:
            zip_dest = Path(output_dir) / f"{model_name}_bundle"
            shutil.make_archive(str(zip_dest), "zip", out_path)
            logger.info("Created downloadable zip bundle at %s.zip", zip_dest)

        return out_path
