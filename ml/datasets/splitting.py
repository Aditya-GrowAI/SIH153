"""
Dataset splitting strategies to prevent temporal and scenario leakage.

Supports:
1. Scenario-based splitting: Independent attack scenarios assigned exclusively
   to Train, Val, or Test sets.
2. Chronological splitting: Time-ordered split per scenario.
"""

from __future__ import annotations

import logging
from typing import Dict, List, Optional, Tuple

import numpy as np
import pandas as pd

logger = logging.getLogger(__name__)


def scenario_based_split(
    scenario_names: list[str],
    train_ratio: float = 0.70,
    val_ratio: float = 0.15,
    test_ratio: float = 0.15,
    seed: int = 42,
) -> Dict[str, list[str]]:
    """
    Partitions scenario IDs into train, validation, and test splits without leakage.
    """
    scenarios = sorted(list(set(scenario_names)))
    rng = np.random.default_rng(seed)
    shuffled = rng.permutation(scenarios).tolist()

    n = len(shuffled)
    n_train = max(1, int(round(n * train_ratio)))
    n_val = max(1, int(round(n * val_ratio))) if n >= 3 else 0

    train_scenarios = shuffled[:n_train]
    val_scenarios = shuffled[n_train : n_train + n_val]
    test_scenarios = shuffled[n_train + n_val :]

    if not test_scenarios and len(shuffled) >= 2:
        test_scenarios = [val_scenarios.pop()] if val_scenarios else [train_scenarios.pop()]

    logger.info(
        "Scenario Split: Train=%d (%s), Val=%d (%s), Test=%d (%s)",
        len(train_scenarios), train_scenarios,
        len(val_scenarios), val_scenarios,
        len(test_scenarios), test_scenarios,
    )

    return {
        "train": train_scenarios,
        "val": val_scenarios,
        "test": test_scenarios,
    }


def chronological_split_df(
    df: pd.DataFrame,
    train_ratio: float = 0.70,
    val_ratio: float = 0.15,
) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    """
    Splits DataFrame strictly chronologically by timestamp.
    """
    if "timestamp" in df.columns:
        df = df.sort_values("timestamp")

    n = len(df)
    n_train = int(n * train_ratio)
    n_val = int(n * val_ratio)

    train_df = df.iloc[:n_train].copy()
    val_df = df.iloc[n_train : n_train + n_val].copy()
    test_df = df.iloc[n_train + n_val :].copy()

    return train_df, val_df, test_df
