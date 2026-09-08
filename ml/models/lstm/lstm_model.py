"""
LSTM Temporal Sequence Forecaster for Network Attack State Progression.
"""

from __future__ import annotations

import logging
from typing import Dict, Optional, Tuple

import torch
import torch.nn as nn
import torch.nn.functional as F

logger = logging.getLogger(__name__)


class LSTMForecaster(nn.Module):
    """
    Recurrent temporal network-state forecaster.
    Encodes historical flow window sequence into latent state z_t and predicts
    next-step attack stage probabilities (T+1) and multi-step progression (T+H).
    """

    def __init__(
        self,
        input_size: int,
        hidden_size: int = 128,
        num_layers: int = 2,
        num_classes: int = 14,
        forecast_horizon: int = 1,
        dropout: float = 0.2,
    ) -> None:
        super().__init__()
        self.input_size = input_size
        self.hidden_size = hidden_size
        self.num_layers = num_layers
        self.num_classes = num_classes
        self.forecast_horizon = forecast_horizon

        # Recurrent temporal encoder
        self.lstm = nn.LSTM(
            input_size=input_size,
            hidden_size=hidden_size,
            num_layers=num_layers,
            batch_first=True,
            dropout=dropout if num_layers > 1 else 0.0,
            bidirectional=False,  # Unidirectional to prevent temporal leakage into future
        )

        self.dropout = nn.Dropout(dropout)

        # Next-state classification head (T+1)
        self.fc_next = nn.Sequential(
            nn.Linear(hidden_size, hidden_size // 2),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(hidden_size // 2, num_classes),
        )

        # Multi-step state rollout transition layer (if horizon > 1)
        if forecast_horizon > 1:
            self.fc_horizon = nn.ModuleList([
                nn.Sequential(
                    nn.Linear(hidden_size, hidden_size // 2),
                    nn.ReLU(),
                    nn.Dropout(dropout),
                    nn.Linear(hidden_size // 2, num_classes),
                )
                for _ in range(forecast_horizon)
            ])
        else:
            self.fc_horizon = None

    def forward(
        self, x: torch.Tensor
    ) -> Tuple[torch.Tensor, torch.Tensor, torch.Tensor]:
        """
        Parameters
        ----------
        x : torch.Tensor
            Shape (Batch_Size, Lookback_Steps, Input_Dim)

        Returns
        -------
        logits_next : torch.Tensor
            Shape (Batch_Size, Num_Classes)
        latent_state : torch.Tensor
            Shape (Batch_Size, Hidden_Size) — compressed network world state z_t
        logits_horizon : torch.Tensor
            Shape (Batch_Size, Horizon, Num_Classes)
        """
        lstm_out, (hn, cn) = self.lstm(x)
        
        # Take the final hidden state representation z_t
        latent_state = self.dropout(lstm_out[:, -1, :])

        # Next-step logits (T+1)
        logits_next = self.fc_next(latent_state)

        # Multi-step forecast logits
        if self.fc_horizon is not None:
            horizon_logits = [head(latent_state).unsqueeze(1) for head in self.fc_horizon]
            logits_horizon = torch.cat(horizon_logits, dim=1)
        else:
            logits_horizon = logits_next.unsqueeze(1)

        return logits_next, latent_state, logits_horizon

    @torch.no_grad()
    def predict_proba(self, x: torch.Tensor) -> Tuple[torch.Tensor, torch.Tensor]:
        """
        Inference helper: returns softmax probability distributions.
        """
        self.eval()
        logits_next, _, logits_horizon = self(x)
        probs_next = F.softmax(logits_next, dim=-1)
        probs_horizon = F.softmax(logits_horizon, dim=-1)
        return probs_next, probs_horizon
