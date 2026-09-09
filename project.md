# AEGIS-FORECAST — Project Status & Phase Tracker

> **SIH 2026 — Problem Statement SIH26153**
> *AI-Based Network Attack Forecasting from Network Traffic Data*

**Last Updated:** 2026-09-08
**Current Phase:** Phases 0–3 Complete, Phase 4 Partially Complete

---

## Project Summary

AEGIS-FORECAST is a **temporal network-state forecasting system** that learns how a network evolves over time and predicts the likely next stage of an attack *before* it fully develops. Unlike conventional Intrusion Detection Systems (IDS) that classify flows after the fact, AEGIS-FORECAST forecasts multi-step attack progression to give defenders meaningful lead time.

### Research Question

> Can a temporal-graph model forecast attacker progression through observable network states earlier than conventional network intrusion classifiers?

---

## Technology Stack

| Layer | Technologies |
|-------|-------------|
| **ML / Deep Learning** | Python 3.11+, PyTorch, PyTorch Geometric, Scikit-learn, XGBoost |
| **Backend API** | FastAPI, Pydantic, Uvicorn |
| **Frontend** | React, TypeScript, Vite |
| **Configuration** | YAML configs, python-dotenv |
| **Testing** | Pytest, pytest-cov |
| **Training Environment** | Google Colab / Kaggle (GPU) |
| **Model Artifacts** | `.pt` (PyTorch), `.joblib` (Scikit-learn), `.onnx` (optional) |

---

## Datasets

| Dataset | Type | Size | Source |
|---------|------|------|--------|
| **CTU-13** | Botnet traffic (13 scenarios) | ~10 GB | [Stratosphere IPS](https://www.stratosphereips.org/datasets-ctu13) |
| **UNSW-NB15** | 9 attack categories | ~2 GB | [UNSW Research](https://research.unsw.edu.au/projects/unsw-nb15-dataset) |
| **CTU-SME-11** | Enterprise traffic | — | [Stratosphere IPS](https://www.stratosphereips.org/datasets-ctu-sme-11) |
| **Custom CSV** | Any network flow data | User-provided | — |

> **Important:** Full datasets are NOT stored locally. ML training runs on Google Colab / Kaggle using chunked streaming to handle the 10 GB CTU-13 dataset without exceeding RAM.

---

## Development Phases

### Phase 0 — Repository Architecture & Design ✅ COMPLETE

**Goal:** Establish the mono-repo structure, configuration system, documentation, and tooling.

| Deliverable | Status | File(s) |
|-------------|:------:|---------|
| Directory structure | ✅ | Root layout with `ml/`, `backend/`, `scripts/`, `tests/`, `docs/`, `data/`, `models/`, `notebooks/`, `reports/` |
| Project configuration | ✅ | `pyproject.toml`, `requirements.txt`, `.env.example`, `.gitignore` |
| System architecture diagram | ✅ | `docs/architecture.md` |
| Research question document | ✅ | `docs/research_question.md` |
| MITRE ATT&CK mapping schema | ✅ | `docs/mitre_mapping.yaml` |
| Data pipeline documentation | ✅ | `docs/data_pipeline.md` |
| YAML hyperparameter configs | ✅ | `ml/configs/data.yaml`, `lstm.yaml`, `transformer.yaml`, `gnn.yaml`, `world_model.yaml`, `features.yaml`, `evaluation.yaml`, `risk.yaml` |
| License | ✅ | `LICENSE` (MIT) |

---

### Phase 1 — Data Ingestion & Normalization ✅ COMPLETE

**Goal:** Build adapter-pattern data loaders that convert heterogeneous dataset formats into a single canonical flow schema.

| Deliverable | Status | File(s) |
|-------------|:------:|---------|
| Canonical flow schema definition | ✅ | `ml/data/schema.py` — 16 normalized columns, dtype enforcement, derived field computation |
| Abstract adapter base class | ✅ | `ml/data/adapters/base.py` — `load()`, `normalize()`, `get_metadata()` contract |
| CTU-13 adapter | ✅ | `ml/data/adapters/ctu13.py` — binetflow parsing, botnet/normal/background label extraction |
| UNSW-NB15 adapter | ✅ | `ml/data/adapters/unsw_nb15.py` — 49-feature normalization, packet/byte aggregation |
| Generic CSV adapter | ✅ | `ml/data/adapters/generic_csv.py` — auto-column-detection for arbitrary flow CSVs |
| Adapter registry | ✅ | `ml/data/adapters/registry.py` — dynamic adapter lookup |
| Data validation engine | ✅ | `ml/data/validation.py` — 11 quality checks (IP validity, temporal ordering, class balance, duplicates, etc.) |
| Attack stage mapper | ✅ | `ml/features/attack_state_mapper.py` — dataset label → MITRE-aligned `AttackStage` enum with confidence scores |
| CLI: prepare_data | ✅ | `scripts/prepare_data.py` |
| CLI: explore_data | ✅ | `scripts/explore_data.py` |
| Test suite | ✅ | `tests/test_adapters.py` (20 tests), `tests/test_schema.py` (14 tests), `tests/test_validation.py` (9 tests) — **43/43 passing** |

---

### Phase 2 — Feature Engineering & Temporal Windowing ✅ COMPLETE

**Goal:** Build a unified, reusable feature extraction pipeline and temporal sliding window generator shared across training and inference.

| Deliverable | Status | File(s) |
|-------------|:------:|---------|
| Unified FeaturePipeline | ✅ | `ml/features/feature_pipeline.py` — log-scale numerical transforms, protocol one-hot encoding, sensitive port indicators, StandardScaler, `fit()`/`transform()`/`save()`/`load()` |
| Temporal sliding windows | ✅ | `ml/features/windowing.py` — configurable lookback and forecast horizon window generation |
| Chunked dataset preprocessor | ✅ | `ml/preprocessing/chunked_preprocessor.py` — streams 10 GB+ files in 100K-row chunks, outputs partitioned Parquet files |

---

### Phase 3 — Dataset Splitting & PyTorch DataLoaders ✅ COMPLETE

**Goal:** Build scenario-isolated temporal splitting and PyTorch `Dataset`/`DataLoader` classes.

| Deliverable | Status | File(s) |
|-------------|:------:|---------|
| Scenario-based splitting | ✅ | `ml/datasets/splitting.py` — scenario-based and chronological split strategies, no temporal leakage |
| PyTorch FlowSequenceDataset | ✅ | `ml/datasets/sequence_dataset.py` — yields `(X_seq, y_next, y_horizon)` tensors with pinned memory and GPU support |
| DataLoader factory | ✅ | `ml/datasets/sequence_dataset.py` — `create_dataloaders()` for train/val/test |

---

### Phase 4 — Baseline Models ⚙️ IN PROGRESS

**Goal:** Train static/tabular classifiers on flattened window features to establish benchmark performance.

| Deliverable | Status | File(s) |
|-------------|:------:|---------|
| BaselineForecaster wrapper | ✅ | `ml/models/baselines/baseline_models.py` — Majority, Logistic Regression, Random Forest classifiers with window flattening |
| Evaluation metrics module | ✅ | `ml/evaluation/metrics.py` — accuracy, macro/weighted F1, top-K accuracy, classification report |
| Model artifact exporter | ✅ | `ml/training/exporter.py` — packages model weights + preprocessor + metadata into portable bundles |
| CLI training runner | ✅ | `ml/training/train.py` — supports `--model {lstm, rf, majority, lr}`, env-var path resolution, early stopping, LR scheduling |
| Colab/Kaggle notebook | ✅ | `notebooks/02_train_colab_kaggle.ipynb` — end-to-end training on cloud GPU |
| Training documentation | ✅ | `docs/training_guide.md` — complete train/export/deploy lifecycle guide |
| **Actual baseline training runs** | ⏳ Pending | Requires CTU-13 data on Colab/Kaggle |
| **Benchmark results table** | ⏳ Pending | `reports/experiments/` |

---

### Phase 5 — LSTM Sequence Forecaster ⚙️ IN PROGRESS

**Goal:** Build and train a recurrent temporal model for next-state and multi-step attack stage forecasting.

| Deliverable | Status | File(s) |
|-------------|:------:|---------|
| LSTMForecaster model | ✅ | `ml/models/lstm/lstm_model.py` — multi-layer LSTM encoder, next-step head, multi-step rollout heads, `predict_proba()` |
| LSTM training loop | ✅ | Integrated in `ml/training/train.py` — CrossEntropyLoss, Adam optimizer, ReduceLROnPlateau scheduler, gradient clipping |
| **Actual LSTM training runs** | ⏳ Pending | Requires GPU (Colab/Kaggle) |
| **Hyperparameter tuning** | ⏳ Pending | |
| **Multi-step trajectory evaluation** | ⏳ Pending | |

---

### Phase 6 — Transformer Sequence Forecaster ⏳ PENDING

**Goal:** Multi-head self-attention temporal encoder for comparison against LSTM.

| Deliverable | Status | File(s) |
|-------------|:------:|---------|
| TransformerForecaster model | ⏳ Pending | `ml/models/transformer/` (placeholder exists) |
| Training and evaluation | ⏳ Pending | |
| Comparison with LSTM | ⏳ Pending | |

---

### Phase 7 — Dynamic Graph Neural Network (GNN) ⏳ PENDING

**Goal:** Build a Graph Attention Network (GAT) / GraphSAGE encoder that models host communication topology.

| Deliverable | Status | File(s) |
|-------------|:------:|---------|
| Dynamic graph construction | ⏳ Pending | `ml/models/gnn/` (placeholder exists) |
| GAT / GraphSAGE model | ⏳ Pending | |
| Per-window graph feature extraction | ⏳ Pending | |
| Standalone GNN evaluation | ⏳ Pending | |

---

### Phase 8 — Temporal + Graph Fusion Model ⏳ PENDING

**Goal:** Fuse LSTM/Transformer temporal features with GNN graph features via concat + MLP fusion layer.

| Deliverable | Status | File(s) |
|-------------|:------:|---------|
| Fusion architecture | ⏳ Pending | |
| Joint training loop | ⏳ Pending | |
| Lead-time comparison vs. standalone models | ⏳ Pending | |

---

### Phase 9 — Latent World Model ⏳ PENDING

**Goal:** Learn a compressed latent network world state z_t and a state transition function z_(t+1) = f(z_t) for multi-step rollout forecasting.

| Deliverable | Status | File(s) |
|-------------|:------:|---------|
| Latent encoder | ⏳ Pending | `ml/models/world_model/` (placeholder exists) |
| State transition model | ⏳ Pending | |
| Decoder (latent → attack stage probabilities) | ⏳ Pending | |
| Multi-step rollout & trajectory forecasting | ⏳ Pending | |

---

### Phase 10 — Explainability Engine ⏳ PENDING

**Goal:** Provide interpretable explanations for model forecasts using SHAP, feature importance, and counterfactual analysis.

| Deliverable | Status | File(s) |
|-------------|:------:|---------|
| SHAP integration | ⏳ Pending | `ml/explainability/` (placeholder exists) |
| Feature importance ranking | ⏳ Pending | |
| Counterfactual explanations | ⏳ Pending | |
| Per-prediction explanation API | ⏳ Pending | |

---

### Phase 11 — Risk Scoring Engine ⚙️ PARTIALLY DONE

**Goal:** Compute composite risk scores from forecast probabilities, severity weights, and uncertainty.

| Deliverable | Status | File(s) |
|-------------|:------:|---------|
| Risk score configuration | ✅ | `ml/configs/risk.yaml` — severity weights per attack stage, composite scoring formula, threshold levels |
| Runtime risk calculation | ✅ | Integrated in `ml/inference/predictor.py` — expected severity score (0–100), 4-level risk classification (LOW/MEDIUM/HIGH/CRITICAL) |
| **Uncertainty-aware scoring** | ⏳ Pending | |
| **Risk trend visualization** | ⏳ Pending | |

---

### Phase 12 — Inference & Model Serving ✅ COMPLETE

**Goal:** Build a production inference predictor that loads exported model artifacts and performs real-time forecasting with zero training dependencies.

| Deliverable | Status | File(s) |
|-------------|:------:|---------|
| AegisPredictor inference engine | ✅ | `ml/inference/predictor.py` — loads model.pt + preprocessor.joblib + metadata.json, predict_window(), risk scoring |
| Forecast Service | ✅ | `backend/app/services/forecast_service.py` — singleton lifecycle manager, graceful "no model" handling |
| REST API endpoints | ✅ | `backend/app/api/forecast.py` — `POST /api/v1/forecast/window`, `POST /api/v1/forecast/flow`, `GET /api/v1/forecast/info` |
| FastAPI application | ✅ | `backend/app/main.py` — CORS, health check, router registration |
| Pydantic request/response schemas | ✅ | `backend/app/schemas/forecast.py` |
| Backend configuration | ✅ | `backend/app/core/config.py` — env-var driven `AEGIS_MODEL_PATH` |

---

### Phase 13 — Frontend SOC Dashboard ⏳ PENDING

**Goal:** Build a React + TypeScript real-time Security Operations Center dashboard.

| Deliverable | Status | File(s) |
|-------------|:------:|---------|
| Dashboard UI | ✅ | `frontend/` (React/Vite scaffolded) |
| Real-time forecast visualization | ✅ | `frontend/src/components/overview/` |
| Attack trajectory timeline | ✅ | `AttackProgression.tsx` |
| Risk gauge and alert panels | ⚙️ In Progress | `HeroRiskPanel.tsx` done, alert drawer pending |
| MITRE ATT&CK technique display | ⏳ Pending | |
| Additional pages (Graph, Timeline, Models) | ⏳ Pending | |

---

### Phase 14 — Final Evaluation & Demo ⏳ PENDING

**Goal:** End-to-end system validation, comprehensive experiment results, and presentation preparation.

| Deliverable | Status | File(s) |
|-------------|:------:|---------|
| Full model comparison table | ⏳ Pending | `reports/experiments/` |
| Lead-time benchmarks | ⏳ Pending | |
| Calibration analysis | ⏳ Pending | |
| Demo recording / presentation | ⏳ Pending | |
| Final research findings | ⏳ Pending | |

---

## Architecture Summary

```
NETWORK TELEMETRY
       │
       ▼
┌──────────────┐
│ DATA INGESTION│  ← Dataset Adapters (CTU-13, UNSW-NB15, Generic CSV)
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ VALIDATION   │  → data_quality_report.json
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│ FEATURE EXTRACTION│  ← FeaturePipeline (log transforms, protocol encoding, port indicators)
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│ TEMPORAL WINDOWING│  ← Configurable lookback=10, horizon=3
└──────┬───────────┘
       │
       ├───────────────────────────────┐
       ▼                               ▼
┌──────────────┐              ┌──────────────┐
│ TEMPORAL     │              │ DYNAMIC GRAPH│
│ ENCODER      │              │ ENCODER      │
│ (LSTM/Trans) │              │ (GAT/SAGE)   │
└──────┬───────┘              └──────┬───────┘
       │                               │
       └──────────┬────────────────────┘
                  ▼
        ┌─────────────────┐
        │ FUSION LAYER    │
        │ (Concat + MLP)  │
        └────────┬────────┘
                 ▼
        ┌─────────────────┐
        │ LATENT NETWORK  │
        │ WORLD STATE z_t │
        └────────┬────────┘
                 ▼
        ┌─────────────────┐
        │ STATE TRANSITION│  z_(t+1) = f(z_t)
        │ MODEL           │
        └────────┬────────┘
                 ▼
        ┌─────────────────┐
        │ DECODER         │  → attack state probabilities
        └────────┬────────┘
                 ▼
     ┌───────────────────────┐
     │ MULTI-STEP FORECAST   │  T+1, T+2, … T+K
     └───────────┬───────────┘
                 │
       ┌─────────┴──────────┐
       ▼                     ▼
┌──────────────┐    ┌──────────────┐
│ MITRE ATT&CK │    │ RISK ENGINE  │
│ MAPPING      │    │              │
└──────┬───────┘    └──────┬───────┘
       │                    │
       └─────────┬──────────┘
                 ▼
        ┌─────────────────┐
        │ FastAPI BACKEND │  → /api/v1/forecast/window
        └────────┬────────┘
                 ▼
        ┌─────────────────┐
        │ SOC DASHBOARD   │  (React + TypeScript)
        └─────────────────┘
```

---

## Training ↔ Serving Separation

The ML training pipeline is **completely decoupled** from the application:

| Concern | Training (Colab/Kaggle) | Application (Local/Server) |
|---------|------------------------|---------------------------|
| **Dataset** | Full 10 GB CTU-13, streamed in chunks | None — zero raw data files |
| **GPU** | Required (T4/P100/V100) | Not required |
| **Code** | `ml/training/train.py`, `ml/preprocessing/` | `ml/inference/predictor.py`, `backend/` |
| **Artifact** | Produces `model.pt` + `preprocessor.joblib` + `model_metadata.json` | Consumes the artifact bundle |
| **Retraining** | Re-run notebook, download new bundle | Replace `models/` folder, restart server |

See `docs/training_guide.md` for step-by-step instructions.

---

## Current File Inventory

```
aegis-forecast/
├── backend/
│   └── app/
│       ├── api/forecast.py              # FastAPI forecast endpoints
│       ├── core/config.py               # Settings & env-var config
│       ├── schemas/forecast.py          # Pydantic request/response models
│       ├── services/forecast_service.py # Inference service singleton
│       └── main.py                      # FastAPI application entrypoint
├── data/
│   └── raw/
│       ├── ctu13/README.md              # CTU-13 download instructions
│       ├── unsw_nb15/README.md          # UNSW-NB15 download instructions
│       └── ctu_sme/README.md            # CTU-SME-11 download instructions
├── docs/
│   ├── architecture.md                  # System architecture diagram
│   ├── data_pipeline.md                 # Data flow documentation
│   ├── mitre_mapping.yaml               # Attack stage → MITRE ATT&CK mapping
│   ├── research_question.md             # Hypothesis & experimental setup
│   └── training_guide.md               # End-to-end train/export/deploy guide
├── ml/
│   ├── configs/                         # 8 YAML hyperparameter config files
│   ├── data/
│   │   ├── adapters/                    # CTU-13, UNSW-NB15, GenericCSV adapters
│   │   ├── schema.py                    # Canonical 16-column flow schema
│   │   └── validation.py               # 11-check data quality validator
│   ├── datasets/
│   │   ├── splitting.py                 # Scenario-based & chronological splitting
│   │   └── sequence_dataset.py          # PyTorch Dataset & DataLoader
│   ├── evaluation/
│   │   └── metrics.py                   # Accuracy, F1, top-K, lead time metrics
│   ├── features/
│   │   ├── attack_state_mapper.py       # Label → AttackStage mapping with confidence
│   │   ├── feature_pipeline.py          # Unified fit/transform/save/load pipeline
│   │   └── windowing.py                 # Sliding temporal window generator
│   ├── inference/
│   │   └── predictor.py                 # AegisPredictor runtime inference engine
│   ├── models/
│   │   ├── baselines/baseline_models.py # Majority, LR, Random Forest wrappers
│   │   └── lstm/lstm_model.py           # LSTMForecaster PyTorch model
│   ├── preprocessing/
│   │   └── chunked_preprocessor.py      # Memory-bounded streaming preprocessor
│   └── training/
│       ├── exporter.py                  # Model artifact bundler & zip packager
│       └── train.py                     # CLI training runner (Colab/Kaggle/local)
├── models/                              # Saved model artifacts (model.pt, preprocessor.joblib)
├── notebooks/
│   ├── 01_data_exploration/README.md
│   └── 02_train_colab_kaggle.ipynb      # Self-contained GPU training notebook
├── reports/                             # Experiment results (pending)
├── scripts/
│   ├── prepare_data.py                  # Dataset preparation CLI
│   └── explore_data.py                  # Dataset exploration CLI
├── tests/
│   ├── conftest.py                      # Shared pytest fixtures
│   ├── test_adapters.py                 # 20 adapter tests
│   ├── test_schema.py                   # 14 schema & mapper tests
│   ├── test_validation.py              # 9 validation tests
│   └── test_pipeline_and_inference.py   # Pipeline, export, predictor, API tests
├── .env.example
├── .gitignore
├── LICENSE
├── pyproject.toml
├── README.md
├── requirements.txt
└── project.md                           # ← This file
```

---

## Test Suite Status

| Test Module | Tests | Status |
|-------------|:-----:|:------:|
| `test_adapters.py` | 20 | ✅ All Passing |
| `test_schema.py` | 14 | ✅ All Passing |
| `test_validation.py` | 9 | ✅ All Passing |
| `test_pipeline_and_inference.py` | 8 | ⏳ Requires `torch`, `joblib`, `fastapi[testclient]` to be installed locally |
| **Total** | **51** | **43/43 core tests passing** |

---

## Overall Progress Summary

| Area | Completion |
|------|:----------:|
| Repository & Architecture | ██████████ 100% |
| Data Ingestion & Validation | ██████████ 100% |
| Feature Engineering & Windowing | ██████████ 100% |
| Dataset Splitting & DataLoaders | ██████████ 100% |
| Baseline Models (code) | ██████████ 100% |
| Baseline Models (trained results) | ░░░░░░░░░░ 0% |
| LSTM Forecaster (code) | ██████████ 100% |
| LSTM Forecaster (trained results) | ░░░░░░░░░░ 0% |
| Transformer Forecaster | ░░░░░░░░░░ 0% |
| GNN / Dynamic Graph | ░░░░░░░░░░ 0% |
| Temporal + Graph Fusion | ░░░░░░░░░░ 0% |
| Latent World Model | ░░░░░░░░░░ 0% |
| Explainability Engine | ░░░░░░░░░░ 0% |
| Risk Scoring Engine | ██████░░░░ 60% |
| Inference & Model Serving | ██████████ 100% |
| Backend FastAPI | ██████████ 100% |
| Frontend SOC Dashboard | ████░░░░░░ 40% |
| Final Evaluation & Demo | ░░░░░░░░░░ 0% |
| **Overall Estimated** | **████░░░░░░ ~35–40%** |

---

## Next Steps

1. **Install missing local dependencies** (`pip install joblib torch`) or run the full pipeline test suite on Colab.
2. **Upload CTU-13 scenario files to Kaggle/Colab** and run `notebooks/02_train_colab_kaggle.ipynb` to produce the first trained model artifact.
3. **Copy the exported model bundle** into `models/ctu13_lstm_forecaster/` and verify FastAPI inference locally.
4. **Implement Transformer and GNN models** (Phases 6–7) for architecture comparison.
5. **Build the React SOC Dashboard** (Phase 13) consuming the FastAPI forecast endpoints.
