"""
Tests for chunked preprocessing, feature pipeline, sequence datasets,
model export, AegisPredictor, and FastAPI endpoints.
"""

from __future__ import annotations

import json
from pathlib import Path
import numpy as np
import pandas as pd
import pytest
import torch
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.services.forecast_service import ForecastService, forecast_service
from ml.data.schema import AttackStage
from ml.datasets.sequence_dataset import FlowSequenceDataset, create_dataloaders
from ml.datasets.splitting import scenario_based_split
from ml.features.feature_pipeline import FeaturePipeline
from ml.features.windowing import create_sliding_windows
from ml.inference.predictor import AegisPredictor
from ml.models.lstm.lstm_model import LSTMForecaster
from ml.preprocessing.chunked_preprocessor import ChunkedDatasetPreprocessor
from ml.training.exporter import ModelArtifactExporter


@pytest.fixture
def sample_flow_df():
    """Generates synthetic multi-scenario flow data."""
    rows = []
    scenarios = ["scenario_1", "scenario_2", "scenario_3"]
    stages = [AttackStage.NORMAL, AttackStage.RECONNAISSANCE, AttackStage.COMMAND_AND_CONTROL]

    for sc_idx, sc in enumerate(scenarios):
        for i in range(25):
            rows.append({
                "timestamp": pd.Timestamp("2023-01-01 10:00:00") + pd.Timedelta(seconds=i * 5),
                "src_ip": f"192.168.1.{10 + sc_idx}",
                "dst_ip": f"10.0.0.{20 + i % 3}",
                "src_port": 49152 + i,
                "dst_port": 80 if i % 2 == 0 else 443,
                "protocol": "tcp" if i % 3 != 0 else "udp",
                "duration": 0.5 + 0.1 * (i % 5),
                "packets": 10 + i * 2,
                "bytes": 500 + i * 150,
                "flow_rate": 1000.0,
                "packet_rate": 20.0,
                "connection_state": "CON",
                "label": "test",
                "scenario": sc,
                "attack_category": "Botnet" if sc_idx > 0 else "Normal",
                "attack_stage": stages[sc_idx].value,
            })
    return pd.DataFrame(rows)


# ── Feature Pipeline Tests ──────────────────────────────────────────

class TestFeaturePipeline:

    def test_fit_transform_and_persistence(self, sample_flow_df, tmp_path):
        pipeline = FeaturePipeline()
        feats = pipeline.fit_transform(sample_flow_df)

        assert feats.shape[0] == len(sample_flow_df)
        assert feats.shape[1] == pipeline.num_features
        assert pipeline.is_fitted

        # Test save and reload
        save_path = tmp_path / "pipeline.joblib"
        pipeline.save(save_path)
        assert save_path.exists()

        reloaded = FeaturePipeline.load(save_path)
        assert reloaded.is_fitted
        assert reloaded.num_features == pipeline.num_features

        feats_reloaded = reloaded.transform(sample_flow_df)
        np.testing.assert_allclose(feats, feats_reloaded, rtol=1e-5)

    def test_label_encoding(self):
        pipeline = FeaturePipeline()
        labels = ["NORMAL", "RECONNAISSANCE", "COMMAND_AND_CONTROL", "NON_EXISTENT_LABEL"]
        encoded = pipeline.encode_labels(labels)
        assert len(encoded) == 4
        assert encoded[0] == pipeline.stage_to_id["NORMAL"]
        assert encoded[3] == pipeline.stage_to_id["UNKNOWN"]

        decoded = pipeline.decode_labels(encoded)
        assert decoded[0] == "NORMAL"
        assert decoded[1] == "RECONNAISSANCE"
        assert decoded[3] == "UNKNOWN"


# ── Windowing and Dataset Tests ─────────────────────────────────────

class TestWindowingAndDataset:

    def test_sliding_windows(self):
        feats = np.random.randn(20, 8).astype(np.float32)
        labels = np.random.randint(0, 5, size=(20,))

        x_w, y_next, y_h = create_sliding_windows(feats, labels, lookback=5, horizon=2)
        assert x_w.shape == (14, 5, 8)
        assert y_next.shape == (14,)
        assert y_h.shape == (14, 2)

    def test_dataloaders(self):
        feats = np.random.randn(25, 6).astype(np.float32)
        labels = np.random.randint(0, 3, size=(25,))
        windows = create_sliding_windows(feats, labels, lookback=4, horizon=1)

        train_l, val_l, _ = create_dataloaders(windows, windows, batch_size=4)
        for x_b, y_n_b, y_h_b in train_l:
            assert x_b.shape[1:] == (4, 6)
            assert len(y_n_b) == len(x_b)
            break


# ── Model, Exporter and Predictor Tests ──────────────────────────────

class TestModelExporterAndPredictor:

    def test_export_and_predict_flow(self, sample_flow_df, tmp_path):
        pipeline = FeaturePipeline()
        pipeline.fit(sample_flow_df)

        model = LSTMForecaster(
            input_size=pipeline.num_features,
            hidden_size=32,
            num_layers=1,
            num_classes=pipeline.num_classes,
            forecast_horizon=2,
        )

        export_dir = ModelArtifactExporter.export(
            model=model,
            pipeline=pipeline,
            output_dir=tmp_path,
            model_name="test_lstm_forecaster",
            metrics={"accuracy": 0.95},
            create_zip=True,
        )

        assert (export_dir / "model.pt").exists()
        assert (export_dir / "preprocessor.joblib").exists()
        assert (export_dir / "model_metadata.json").exists()
        assert (tmp_path / "test_lstm_forecaster_bundle.zip").exists()

        # Predictor test
        predictor = AegisPredictor(model_dir=export_dir)
        sample_window = sample_flow_df.iloc[:5].to_dict(orient="records")
        res = predictor.predict_window(sample_window)

        assert "predicted_stage" in res
        assert "confidence" in res
        assert "risk_score" in res
        assert "trajectory" in res
        assert len(res["trajectory"]) == 2


# ── FastAPI Service & Route Tests ───────────────────────────────────

class TestFastAPIRoutes:

    def test_health_endpoint(self):
        client = TestClient(app)
        res = client.get("/health")
        assert res.status_code == 200
        assert res.json()["status"] == "healthy"

    def test_forecast_flow_with_loaded_model(self, sample_flow_df, tmp_path):
        # Create artifact
        pipeline = FeaturePipeline().fit(sample_flow_df)
        model = LSTMForecaster(
            input_size=pipeline.num_features,
            hidden_size=16,
            num_layers=1,
            num_classes=pipeline.num_classes,
            forecast_horizon=1,
        )
        export_dir = ModelArtifactExporter.export(
            model=model,
            pipeline=pipeline,
            output_dir=tmp_path,
            model_name="test_api_model",
            create_zip=False,
        )

        # Inject into service
        forecast_service.model_dir = export_dir
        forecast_service._initialize()

        client = TestClient(app)
        info_res = client.get("/api/v1/forecast/info")
        assert info_res.status_code == 200
        assert info_res.json()["is_loaded"] is True

        payload = {
            "flows": [
                {
                    "src_ip": "192.168.1.10",
                    "dst_ip": "10.0.0.1",
                    "src_port": 49152,
                    "dst_port": 80,
                    "protocol": "tcp",
                    "duration": 0.2,
                    "packets": 5,
                    "bytes": 500,
                }
            ]
        }
        res = client.post("/api/v1/forecast/window", json=payload)
        assert res.status_code == 200
        body = res.json()
        assert "predicted_stage" in body
        assert "risk_score" in body
        assert "trajectory" in body
