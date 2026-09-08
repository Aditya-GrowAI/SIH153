"""
PyTorch Dataset and DataLoader wrappers for sequence forecasting.
"""

from __future__ import annotations

import logging
from typing import Optional, Tuple

import numpy as np
import torch
from torch.utils.data import DataLoader, Dataset

logger = logging.getLogger(__name__)


class FlowSequenceDataset(Dataset):
    """
    PyTorch Dataset wrapping sequence feature windows and multi-step forecast labels.
    """

    def __init__(
        self,
        X_seq: np.ndarray,
        y_next: np.ndarray,
        y_horizon: Optional[np.ndarray] = None,
    ) -> None:
        self.X = torch.as_tensor(X_seq, dtype=torch.float32)
        self.y_next = torch.as_tensor(y_next, dtype=torch.long)
        if y_horizon is not None:
            self.y_horizon = torch.as_tensor(y_horizon, dtype=torch.long)
        else:
            self.y_horizon = self.y_next.unsqueeze(1)

    def __len__(self) -> int:
        return len(self.X)

    def __getitem__(self, idx: int) -> Tuple[torch.Tensor, torch.Tensor, torch.Tensor]:
        return self.X[idx], self.y_next[idx], self.y_horizon[idx]


def create_dataloaders(
    train_windows: Tuple[np.ndarray, np.ndarray, np.ndarray],
    val_windows: Tuple[np.ndarray, np.ndarray, np.ndarray],
    test_windows: Optional[Tuple[np.ndarray, np.ndarray, np.ndarray]] = None,
    batch_size: int = 64,
    num_workers: int = 0,
) -> Tuple[DataLoader, DataLoader, Optional[DataLoader]]:
    """
    Constructs PyTorch DataLoaders from sequence window tuples.
    """
    train_ds = FlowSequenceDataset(train_windows[0], train_windows[1], train_windows[2])
    val_ds = FlowSequenceDataset(val_windows[0], val_windows[1], val_windows[2])

    train_loader = DataLoader(
        train_ds,
        batch_size=batch_size,
        shuffle=True,
        num_workers=num_workers,
        pin_memory=torch.cuda.is_available(),
    )
    val_loader = DataLoader(
        val_ds,
        batch_size=batch_size,
        shuffle=False,
        num_workers=num_workers,
        pin_memory=torch.cuda.is_available(),
    )

    test_loader = None
    if test_windows is not None and len(test_windows[0]) > 0:
        test_ds = FlowSequenceDataset(test_windows[0], test_windows[1], test_windows[2])
        test_loader = DataLoader(
            test_ds,
            batch_size=batch_size,
            shuffle=False,
            num_workers=num_workers,
        )

    return train_loader, val_loader, test_loader
