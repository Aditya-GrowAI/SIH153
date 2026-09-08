"""
Training runner for AEGIS-FORECAST models (LSTM & Baselines).

Designed for standalone execution in Google Colab, Kaggle GPU notebooks, or cloud VMs.
"""

from __future__ import annotations

import argparse
import logging
import os
import sys
from pathlib import Path
from typing import Optional

import numpy as np
import pandas as pd
import torch
import torch.nn as nn
from torch.optim import Adam
from torch.optim.lr_scheduler import ReduceLROnPlateau

from ml.datasets.sequence_dataset import create_dataloaders
from ml.datasets.splitting import scenario_based_split
from ml.evaluation.metrics import evaluate_forecasts
from ml.features.feature_pipeline import FeaturePipeline
from ml.features.windowing import create_sliding_windows
from ml.models.baselines.baseline_models import BaselineForecaster
from ml.models.lstm.lstm_model import LSTMForecaster
from ml.preprocessing.chunked_preprocessor import ChunkedDatasetPreprocessor
from ml.training.exporter import ModelArtifactExporter

logger = logging.getLogger(__name__)


def load_dataset_splits(
    data_dir: Path,
    dataset_name: str,
    pipeline: FeaturePipeline,
    lookback: int = 10,
    horizon: int = 1,
) -> tuple[
    tuple[np.ndarray, np.ndarray, np.ndarray],
    tuple[np.ndarray, np.ndarray, np.ndarray],
    tuple[np.ndarray, np.ndarray, np.ndarray],
]:
    """
    Loads parquet partitions from interim or processes raw files on the fly.
    Extracts features and builds window sequences isolated by scenario.
    """
    interim_dir = data_dir if data_dir.name != "raw" else data_dir.parent / "interim" / dataset_name
    parquet_files = sorted(list(interim_dir.glob("*.parquet"))) if interim_dir.exists() else []

    if not parquet_files:
        logger.info("No interim parquet partitions found in %s. Running chunked preprocessor...", interim_dir)
        preprocessor = ChunkedDatasetPreprocessor(
            dataset_name=dataset_name,
            raw_dir=data_dir,
            output_dir=interim_dir,
            chunk_size=100_000,
        )
        parquet_files = preprocessor.process_all()

    if not parquet_files:
        raise FileNotFoundError(f"No processed data partitions available in {interim_dir}")

    # Read and group by scenario
    frames = [pd.read_parquet(f) for f in parquet_files]
    full_df = pd.concat(frames, ignore_index=True)
    logger.info("Loaded full dataset: %d rows across %d partitions", len(full_df), len(parquet_files))

    scenarios = full_df["scenario"].dropna().unique().tolist()
    if not scenarios:
        scenarios = ["scenario_default"]
        full_df["scenario"] = "scenario_default"

    splits = scenario_based_split(scenarios, train_ratio=0.70, val_ratio=0.15, test_ratio=0.15)

    train_df = full_df[full_df["scenario"].isin(splits["train"])]
    val_df = full_df[full_df["scenario"].isin(splits["val"])]
    test_df = full_df[full_df["scenario"].isin(splits["test"])]

    logger.info(
        "Split sizes: Train=%d flows, Val=%d flows, Test=%d flows",
        len(train_df), len(val_df), len(test_df)
    )

    # Fit pipeline strictly on train data
    pipeline.fit(train_df)

    def extract_windows_for_df(df: pd.DataFrame) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
        all_x, all_y_next, all_y_h = [], [], []
        for _, sc_group in df.groupby("scenario"):
            if len(sc_group) < lookback + horizon:
                continue
            feats = pipeline.transform(sc_group)
            labels = pipeline.encode_labels(sc_group["attack_stage"].values)
            x_w, y_n, y_h = create_sliding_windows(feats, labels, lookback=lookback, horizon=horizon)
            if len(x_w) > 0:
                all_x.append(x_w)
                all_y_next.append(y_n)
                all_y_h.append(y_h)

        if not all_x:
            return (
                np.empty((0, lookback, pipeline.num_features), dtype=np.float32),
                np.empty((0,), dtype=np.int64),
                np.empty((0, horizon), dtype=np.int64),
            )
        return (
            np.concatenate(all_x, axis=0),
            np.concatenate(all_y_next, axis=0),
            np.concatenate(all_y_h, axis=0),
        )

    train_windows = extract_windows_for_df(train_df)
    val_windows = extract_windows_for_df(val_df)
    test_windows = extract_windows_for_df(test_df)

    logger.info(
        "Window counts: Train=%d, Val=%d, Test=%d (Lookback=%d, Dim=%d)",
        len(train_windows[0]), len(val_windows[0]), len(test_windows[0]),
        lookback, pipeline.num_features,
    )

    return train_windows, val_windows, test_windows


def train_lstm(
    train_windows: tuple[np.ndarray, np.ndarray, np.ndarray],
    val_windows: tuple[np.ndarray, np.ndarray, np.ndarray],
    pipeline: FeaturePipeline,
    epochs: int = 30,
    batch_size: int = 64,
    hidden_size: int = 128,
    num_layers: int = 2,
    learning_rate: float = 1e-3,
    device: Optional[str] = None,
) -> tuple[LSTMForecaster, dict[str, float]]:
    dev = torch.device(
        device if device else ("cuda" if torch.cuda.is_available() else "cpu")
    )
    logger.info("Training LSTM model on device: %s", dev)

    train_loader, val_loader, _ = create_dataloaders(
        train_windows, val_windows, batch_size=batch_size
    )

    input_size = pipeline.num_features
    num_classes = pipeline.num_classes

    model = LSTMForecaster(
        input_size=input_size,
        hidden_size=hidden_size,
        num_layers=num_layers,
        num_classes=num_classes,
        forecast_horizon=train_windows[2].shape[1] if train_windows[2].ndim > 1 else 1,
    ).to(dev)

    criterion = nn.CrossEntropyLoss()
    optimizer = Adam(model.parameters(), lr=learning_rate, weight_decay=1e-4)
    scheduler = ReduceLROnPlateau(optimizer, mode="min", patience=3, factor=0.5)

    best_val_loss = float("inf")
    best_weights = None

    for epoch in range(1, epochs + 1):
        model.train()
        train_loss = 0.0
        for x_b, y_next_b, _ in train_loader:
            x_b, y_next_b = x_b.to(dev), y_next_b.to(dev)
            optimizer.zero_grad()
            logits_next, _, _ = model(x_b)
            loss = criterion(logits_next, y_next_b)
            loss.backward()
            nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
            optimizer.step()
            train_loss += loss.item() * len(x_b)

        train_loss /= max(len(train_loader.dataset), 1)

        # Validation
        model.eval()
        val_loss = 0.0
        val_preds, val_targets = [], []
        with torch.no_grad():
            for x_b, y_next_b, _ in val_loader:
                x_b, y_next_b = x_b.to(dev), y_next_b.to(dev)
                logits_next, _, _ = model(x_b)
                loss = criterion(logits_next, y_next_b)
                val_loss += loss.item() * len(x_b)
                val_preds.extend(logits_next.argmax(dim=-1).cpu().numpy())
                val_targets.extend(y_next_b.cpu().numpy())

        val_loss /= max(len(val_loader.dataset), 1)
        scheduler.step(val_loss)

        if val_loss < best_val_loss:
            best_val_loss = val_loss
            best_weights = {k: v.cpu() for k, v in model.state_dict().items()}

        if epoch % 5 == 0 or epoch == epochs:
            logger.info("Epoch %d/%d — Train Loss: %.4f | Val Loss: %.4f", epoch, epochs, train_loss, val_loss)

    if best_weights:
        model.load_state_dict(best_weights)

    # Evaluate validation metrics
    model.eval()
    val_preds_arr = np.array(val_preds)
    val_targets_arr = np.array(val_targets)
    metrics = evaluate_forecasts(val_targets_arr, val_preds_arr)
    logger.info("Validation Results — Acc: %.4f, Macro F1: %.4f", metrics["accuracy"], metrics["macro_f1"])

    return model.cpu(), metrics


def main() -> None:
    parser = argparse.ArgumentParser(description="AEGIS-FORECAST ML Training Runner")
    parser.add_argument("--dataset", type=str, default="ctu13", help="Dataset name")
    parser.add_argument("--model", type=str, default="lstm", choices=["lstm", "rf", "majority", "lr"])
    parser.add_argument("--data-dir", type=str, default=None, help="Raw data directory or $AEGIS_DATA_DIR")
    parser.add_argument("--output-dir", type=str, default=None, help="Model export directory or $AEGIS_MODEL_DIR")
    parser.add_argument("--epochs", type=int, default=20, help="Number of training epochs")
    parser.add_argument("--batch-size", type=int, default=64, help="Batch size")
    parser.add_argument("--lookback", type=int, default=10, help="Lookback window steps")
    parser.add_argument("--horizon", type=int, default=1, help="Forecast horizon steps")
    parser.add_argument("--lr", type=float, default=0.001, help="Learning rate")
    parser.add_argument("--device", type=str, default=None, help="cpu / cuda")
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")

    raw_data_dir = Path(args.data_dir or os.getenv("AEGIS_DATA_DIR", f"data/raw/{args.dataset}"))
    model_output_dir = Path(args.output_dir or os.getenv("AEGIS_MODEL_DIR", "models"))

    pipeline = FeaturePipeline()
    train_windows, val_windows, test_windows = load_dataset_splits(
        data_dir=raw_data_dir,
        dataset_name=args.dataset,
        pipeline=pipeline,
        lookback=args.lookback,
        horizon=args.horizon,
    )

    if args.model == "lstm":
        model, metrics = train_lstm(
            train_windows=train_windows,
            val_windows=val_windows,
            pipeline=pipeline,
            epochs=args.epochs,
            batch_size=args.batch_size,
            learning_rate=args.lr,
            device=args.device,
        )
    else:
        logger.info("Training baseline model: %s", args.model)
        baseline = BaselineForecaster(model_type=args.model)
        baseline.fit(train_windows[0], train_windows[1])
        preds = baseline.predict(val_windows[0])
        metrics = evaluate_forecasts(val_windows[1], preds)
        model = baseline

    # Export model artifact bundle
    exported_path = ModelArtifactExporter.export(
        model=model,
        pipeline=pipeline,
        output_dir=model_output_dir,
        model_name=f"{args.dataset}_{args.model}_forecaster",
        metrics=metrics,
        config=vars(args),
    )
    logger.info("Training completed. Model artifacts packaged at: %s", exported_path)


if __name__ == "__main__":
    main()
