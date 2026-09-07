# AEGIS-FORECAST

**AI-Based Network Attack Forecasting from Network Traffic Data**

> SIH 2026 — Problem Statement SIH26153

---

## What is this?

AEGIS-FORECAST is **not** a conventional intrusion detection system.

It is a **temporal network-state forecasting system** that learns how a
network evolves over time and predicts the likely next stage of an attack
*before* it fully develops.

**Core claim:** We can learn the evolving state of a network and forecast
attack progression early enough to provide meaningful additional lead time
to defenders.

---

## Architecture

```
Network Telemetry → Data Ingestion → Feature Extraction → Temporal Windowing
→ Network State → [Temporal Encoder + Graph Encoder] → Latent World State
→ State Transition Model → Multi-Step Forecast → MITRE ATT&CK Mapping
→ Explainability → SOC Dashboard
```

See [`docs/architecture.md`](docs/architecture.md) for the full diagram.

---

## Quick Start

### 1. Clone and Install

```bash
git clone <repository_url>
cd aegis-forecast
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
```

### 2. Place Datasets

Download the required datasets and place them in `data/raw/`.
See [`data/raw/README.md`](data/raw/README.md) for instructions.

### 3. Prepare Data

```bash
python scripts/prepare_data.py --dataset ctu13
python scripts/prepare_data.py --dataset unsw_nb15
```

### 4. Explore Data

```bash
python scripts/explore_data.py --dataset ctu13
```

### 5. Run Tests

```bash
python -m pytest tests/ -v
```

---

## Project Structure

```
aegis-forecast/
├── ml/                 # ML pipeline (data, models, training, evaluation)
│   ├── configs/        # YAML hyperparameter & configuration files
│   ├── data/           # Schema, adapters, validation
│   ├── features/       # Feature engineering & attack-state mapping
│   ├── models/         # baselines / lstm / transformer / gnn / world_model
│   ├── training/       # Training loops
│   ├── evaluation/     # Metrics and model comparison
│   ├── explainability/ # SHAP, feature importance, counterfactuals
│   └── inference/      # Prediction serving
├── backend/            # FastAPI REST API
├── frontend/           # React + TypeScript SOC dashboard
├── scripts/            # CLI entry points
├── tests/              # Pytest test suite
├── data/               # raw / interim / processed / forecasts
├── models/             # Saved model checkpoints
├── reports/            # Figures, tables, experiment results
├── notebooks/          # Jupyter notebooks for exploration
└── docs/               # Architecture, research, API, demo documentation
```

---

## Datasets

| Dataset    | Type                  | Source |
|------------|-----------------------|--------|
| CTU-13     | Botnet traffic (13 scenarios) | [Stratosphere IPS](https://www.stratosphereips.org/datasets-ctu13) |
| UNSW-NB15  | 9 attack categories   | [UNSW Research](https://research.unsw.edu.au/projects/unsw-nb15-dataset) |
| CTU-SME-11 | Enterprise traffic    | [Stratosphere IPS](https://www.stratosphereips.org/datasets-ctu-sme-11) |
| Custom CSV | Any network flow data | User-provided |

---

## Models

| Model               | Phase | Status  |
|----------------------|-------|---------|
| Majority baseline    | 4     | Pending |
| Logistic Regression  | 4     | Pending |
| Random Forest        | 4     | Pending |
| XGBoost              | 4     | Pending |
| LSTM                 | 5     | Pending |
| Transformer          | 6     | Pending |
| GNN (GAT)            | 8     | Pending |
| Temporal + Graph     | 9     | Pending |
| Latent World Model   | 10    | Pending |

---

## Key Metrics

- **Next-state accuracy** — can the model predict the next attack stage?
- **Multi-step accuracy** — can it predict 3+ steps ahead?
- **Forecast lead time** — how much earlier does it warn vs. conventional detection?
- **Calibration** — are probability estimates reliable?
- **Macro-F1** — balanced performance across all attack stages

---

## Research Question

> Can a temporal-graph model forecast attacker progression through
> observable network states earlier than conventional network intrusion
> classifiers?

See [`docs/research_question.md`](docs/research_question.md).

---

## Technology Stack

- **ML:** Python 3.11+, PyTorch, PyTorch Geometric, Scikit-learn, XGBoost
- **Backend:** FastAPI, Pydantic, SQLite
- **Frontend:** React, TypeScript, Vite
- **Config:** YAML, python-dotenv
- **Testing:** Pytest

---

## Development Phases

The project follows a strict phase-based development approach.
See the full phase list in the project specification.

**Current status:** Phase 0 (Repository Architecture) + Phase 1 (Data
Ingestion) complete.

---

## Limitations

- Attack-stage mapping from dataset labels involves uncertainty
- CTU-13 and UNSW-NB15 are older datasets that may not reflect modern threats
- No results are claimed until experiments are actually run
- This is a research prototype, not a production-ready security product

---

## License

MIT — see [LICENSE](LICENSE).
