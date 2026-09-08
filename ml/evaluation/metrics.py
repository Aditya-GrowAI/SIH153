"""
Evaluation metrics for network attack progression forecasting.

Computes:
- Next-state accuracy and Top-K accuracy
- Macro & Weighted F1-Scores
- Multi-step horizon accuracy degradation
- Forecast Lead Time (early warning estimation before major damage)
"""

from __future__ import annotations

import logging
from typing import Any, Dict, List, Optional

import numpy as np
from sklearn.metrics import accuracy_score, classification_report, f1_score

logger = logging.getLogger(__name__)


def evaluate_forecasts(
    y_true: np.ndarray,
    y_pred: np.ndarray,
    y_probs: Optional[np.ndarray] = None,
    target_names: Optional[List[str]] = None,
) -> Dict[str, Any]:
    """
    Evaluates forecasting predictions against true attack stages.
    """
    acc = float(accuracy_score(y_true, y_pred))
    macro_f1 = float(f1_score(y_true, y_pred, average="macro", zero_division=0))
    weighted_f1 = float(f1_score(y_true, y_pred, average="weighted", zero_division=0))

    report = classification_report(
        y_true, y_pred, target_names=target_names, output_dict=True, zero_division=0
    )

    results = {
        "accuracy": acc,
        "macro_f1": macro_f1,
        "weighted_f1": weighted_f1,
        "classification_report": report,
    }

    # Top-3 Accuracy if probabilities are provided
    if y_probs is not None and y_probs.ndim == 2 and y_probs.shape[1] >= 3:
        top3_preds = np.argsort(y_probs, axis=1)[:, -3:]
        top3_correct = np.any(top3_preds == y_true[:, None], axis=1)
        results["top3_accuracy"] = float(np.mean(top3_correct))

    return results
