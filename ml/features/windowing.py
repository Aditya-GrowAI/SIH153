"""
Temporal windowing utilities for next-state and multi-step forecasting.

Transforms chronological network flows into sliding lookback windows (X)
and multi-step future horizons (y) for sequence and state transition models.
"""

from __future__ import annotations

import logging
from typing import Optional, Tuple

import numpy as np
import pandas as pd

logger = logging.getLogger(__name__)


def create_sliding_windows(
    features: np.ndarray,
    labels: np.ndarray,
    lookback: int = 10,
    horizon: int = 1,
    stride: int = 1,
) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
    """
    Constructs sequence windows from 2D feature and 1D label arrays.

    Parameters
    ----------
    features : np.ndarray
        Array of shape (N, D) where N is number of flows and D is feature dim.
    labels : np.ndarray
        Array of shape (N,) containing integer encoded attack stage labels.
    lookback : int
        Number of historical steps W in each input sequence window.
    horizon : int
        Number of future steps H to forecast (e.g. 1 for T+1, 3 for T+1..T+3).
    stride : int
        Step size between consecutive windows.

    Returns
    -------
    X_seq : np.ndarray
        Shape (Num_Windows, lookback, D)
    y_next : np.ndarray
        Shape (Num_Windows,) next-step targets (T+1)
    y_horizon : np.ndarray
        Shape (Num_Windows, horizon) multi-step forecast targets (T+1..T+H)
    """
    n_samples = len(features)
    min_required = lookback + horizon
    if n_samples < min_required:
        return (
            np.empty((0, lookback, features.shape[1] if features.ndim > 1 else 0), dtype=np.float32),
            np.empty((0,), dtype=np.int64),
            np.empty((0, horizon), dtype=np.int64),
        )

    num_windows = (n_samples - min_required) // stride + 1

    x_list = []
    y_next_list = []
    y_horiz_list = []

    for i in range(0, num_windows * stride, stride):
        x_window = features[i : i + lookback]
        next_target = labels[i + lookback]
        horiz_target = labels[i + lookback : i + lookback + horizon]

        x_list.append(x_window)
        y_next_list.append(next_target)
        y_horiz_list.append(horiz_target)

    return (
        np.array(x_list, dtype=np.float32),
        np.array(y_next_list, dtype=np.int64),
        np.array(y_horiz_list, dtype=np.int64),
    )
