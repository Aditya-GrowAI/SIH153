"""
Baseline models for network attack state forecasting benchmarks.
"""

from __future__ import annotations

import logging
from typing import Optional

import numpy as np
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression

logger = logging.getLogger(__name__)


class BaselineForecaster:
    """
    Wrapper for non-recurrent tabular / window-flattened baseline models.
    """

    def __init__(self, model_type: str = "rf", n_estimators: int = 100, random_state: int = 42) -> None:
        self.model_type = model_type.lower()
        if self.model_type == "majority":
            self.model = DummyClassifier(strategy="most_frequent")
        elif self.model_type == "lr":
            self.model = LogisticRegression(max_iter=1000, random_state=random_state)
        elif self.model_type == "rf":
            self.model = RandomForestClassifier(
                n_estimators=n_estimators, max_depth=15, n_jobs=-1, random_state=random_state
            )
        else:
            raise ValueError(f"Unknown baseline type: {model_type}")

    def _flatten_windows(self, X_seq: np.ndarray) -> np.ndarray:
        if X_seq.ndim == 3:
            return X_seq.reshape(X_seq.shape[0], -1)
        return X_seq

    def fit(self, X_seq: np.ndarray, y: np.ndarray) -> "BaselineForecaster":
        X_flat = self._flatten_windows(X_seq)
        self.model.fit(X_flat, y)
        return self

    def predict(self, X_seq: np.ndarray) -> np.ndarray:
        X_flat = self._flatten_windows(X_seq)
        return self.model.predict(X_flat)

    def predict_proba(self, X_seq: np.ndarray) -> np.ndarray:
        X_flat = self._flatten_windows(X_seq)
        return self.model.predict_proba(X_flat)
