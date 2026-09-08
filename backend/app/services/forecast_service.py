"""
Forecast service wrapping AegisPredictor.
"""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Any, Dict, List, Optional

from ml.inference.predictor import AegisPredictor
from backend.app.core.config import settings

logger = logging.getLogger(__name__)


class ForecastService:
    """
    Singleton service maintaining loaded inference predictor in FastAPI runtime memory.
    """

    def __init__(self, model_dir: Optional[str | Path] = None) -> None:
        self.model_dir = Path(model_dir or settings.MODEL_DIR)
        self.predictor: Optional[AegisPredictor] = None
        self._initialize()

    def _initialize(self) -> None:
        if self.model_dir.exists() and (self.model_dir / "model_metadata.json").exists():
            try:
                self.predictor = AegisPredictor(model_dir=self.model_dir)
                logger.info("ForecastService initialized model from %s", self.model_dir)
            except Exception as e:
                logger.error("Failed to load model from %s: %s", self.model_dir, e)
                self.predictor = None
        else:
            logger.warning(
                "Model artifacts not found at %s. Please train or copy model into %s.",
                self.model_dir,
                self.model_dir,
            )
            self.predictor = None

    @property
    def is_ready(self) -> bool:
        return self.predictor is not None

    def get_info(self) -> Dict[str, Any]:
        if not self.predictor:
            return {
                "model_name": "none",
                "model_type": "not_loaded",
                "is_loaded": False,
                "model_dir": str(self.model_dir),
            }
        meta = self.predictor.metadata
        return {
            "model_name": meta.get("model_name", "unknown"),
            "model_type": meta.get("model_type", "unknown"),
            "is_loaded": True,
            "model_dir": str(self.model_dir),
            "num_features": meta.get("num_features"),
            "num_classes": meta.get("num_classes"),
            "exported_at": meta.get("exported_at"),
            "metrics": meta.get("metrics"),
        }

    def forecast_window(self, flows: List[Dict[str, Any]]) -> Dict[str, Any]:
        if not self.predictor:
            raise RuntimeError(
                f"Inference model is not loaded. Model artifact expected at '{self.model_dir}'. "
                f"Please train the model using Colab/Kaggle and copy the exported bundle."
            )
        return self.predictor.predict_window(flows)


# Global singleton instance
forecast_service = ForecastService()
