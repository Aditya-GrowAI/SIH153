# AEGIS-FORECAST — Separated ML Training & Deployment Guide

## Overview

Due to the size of the CTU-13 dataset (~10 GB) and GPU acceleration requirements for temporal deep learning (LSTM / Spatio-Temporal Forecasters), **model training is completely separated from application serving**.

- **Application (Local Machine / Server):** Runs FastAPI and the React SOC dashboard. Loads lightweight exported model artifacts (`.pt` / `.joblib` + preprocessor) with **zero** local dataset dependencies.
- **ML Training Pipeline (Google Colab / Kaggle / Cloud GPU):** Runs memory-bounded chunked preprocessing, scenario-isolated sequence generation, model training, evaluation, and artifact bundling.

---

## Architecture Flow

```
┌─────────────────────────────────────────────────────────────┐
│             CLOUD TRAINING (Colab / Kaggle GPU)             │
│                                                             │
│   CTU-13 / UNSW-NB15 Raw Captures (10+ GB)                  │
│               │                                             │
│               ▼                                             │
│   ChunkedDatasetPreprocessor (100k rows/chunk)              │
│               │                                             │
│               ▼                                             │
│   Shared FeaturePipeline (Fitted Scaler & State Encoders)   │
│               │                                             │
│               ▼                                             │
│   LSTM / Baseline Model Training & Evaluation               │
│               │                                             │
│               ▼                                             │
│   ModelArtifactExporter ──► Generates Artifact Bundle:      │
│                             • model.pt                      │
│                             • preprocessor.joblib           │
│                             • model_metadata.json           │
└──────────────────────────────┬──────────────────────────────┘
                               │
                       Download Zip Bundle
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│             LOCAL APPLICATION (FastAPI Backend)             │
│                                                             │
│   `models/ctu13_lstm_forecaster/`                           │
│               │                                             │
│               ▼                                             │
│   AegisPredictor (Consumes artifact bundle)                 │
│               │                                             │
│               ▼                                             │
│   FastAPI Endpoints (/api/v1/forecast/window)               │
│               │                                             │
│               ▼                                             │
│   React / TypeScript SOC Dashboard                          │
└─────────────────────────────────────────────────────────────┘
```

---

## 1. Where to Place the Datasets

### A. Google Colab
In Colab, download individual CTU-13 scenarios (e.g., Scenario 8 or 10) directly into `/content/data/raw/ctu13/`:
```bash
mkdir -p /content/data/raw/ctu13/
wget -P /content/data/raw/ctu13/ https://mcfp.felk.cvut.cz/publicDatasets/CTU-13-Dataset/CTU-13-Dataset/capture20110816-2.binetflow
```

### B. Kaggle
Attach the CTU-13 dataset to your Kaggle notebook. The pipeline automatically resolves paths like `/kaggle/input/ctu13-dataset/`.

### C. Local / Custom Machine (Optional testing)
Place files in:
```
data/raw/ctu13/
  ├── capture20110810.binetflow
  └── capture20110816-2.binetflow
```
Or set the environment variable:
```bash
export AEGIS_DATA_DIR="/path/to/your/raw/dataset"
```

---

## 2. How to Run Chunked Preprocessing

The chunked preprocessor streams 10+ GB captures in manageable chunks (e.g. 100,000 rows), ensuring RAM usage stays low:

```bash
python ml/preprocessing/chunked_preprocessor.py \
  --dataset ctu13 \
  --raw-dir data/raw/ctu13 \
  --output-dir data/interim/ctu13 \
  --chunk-size 100000
```

---

## 3. How to Train the Model

### Option A: Using Google Colab / Kaggle Notebook
Open and run [`notebooks/02_train_colab_kaggle.ipynb`](file:///d:/Dev/Projects/SIH153/notebooks/02_train_colab_kaggle.ipynb). It automates all steps end-to-end on GPU.

### Option B: Using the CLI Training Runner
```bash
python ml/training/train.py \
  --dataset ctu13 \
  --model lstm \
  --data-dir data/raw/ctu13 \
  --output-dir models \
  --epochs 30 \
  --batch-size 128 \
  --lookback 10 \
  --horizon 3 \
  --lr 0.001
```

---

## 4. How the Model is Exported

When training completes, `ModelArtifactExporter` automatically generates a structured artifact bundle:
```
models/ctu13_lstm_forecaster/
  ├── model.pt                # PyTorch model weights & architecture hyperparams
  ├── preprocessor.joblib     # Fitted FeaturePipeline (standard scaler & encoders)
  └── model_metadata.json     # Feature list, classes, metrics, timestamp
```
It also produces `models/ctu13_lstm_forecaster_bundle.zip` for instant cloud download.

---

## 5. How to Copy the Trained Model into the Application

1. Download `ctu13_lstm_forecaster_bundle.zip` from Colab/Kaggle.
2. Extract the folder into your local repository's `models/` directory:
   ```
   SIH153/
   └── models/
       └── ctu13_lstm_forecaster/
           ├── model.pt
           ├── preprocessor.joblib
           └── model_metadata.json
   ```
3. (Optional) Point to a custom path via `.env`:
   ```bash
   AEGIS_MODEL_PATH=models/ctu13_lstm_forecaster
   ```

---

## 6. How FastAPI Loads and Uses the Model

FastAPI uses `ForecastService` (`backend/app/services/forecast_service.py`), which initializes `AegisPredictor`:
- On startup, it reads `model_metadata.json`, deserializes `preprocessor.joblib`, and instantiates `LSTMForecaster` with weights from `model.pt`.
- When an incoming network flow window arrives at `/api/v1/forecast/window`, the preprocessor scales the telemetry and the model performs real-time inference in sub-milliseconds.
- Zero dataset files or training code are invoked at runtime.

### Start the FastAPI Server
```bash
uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --reload
```

---

## 7. How to Retrain Without Modifying Application Code

1. Run the training notebook on Colab/Kaggle with new hyperparameters, new architectures, or updated dataset scenarios.
2. Export the new artifact bundle.
3. Replace the contents of `models/ctu13_lstm_forecaster/` with the new bundle.
4. FastAPI automatically loads the new model on restart. The input/output contract remains 100% stable.
