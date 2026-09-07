# System Architecture

## High-Level Pipeline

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
│ FEATURE EXTRACTION│  ← Flow / Connection / Temporal / Host / Protocol / Graph
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│ TEMPORAL WINDOWING│  ← Configurable window_size, lookback, horizon
└──────┬───────────┘
       │
       ▼
┌──────────────────────┐
│ NETWORK STATE        │  ← Feature vectors per time window
│ REPRESENTATION       │
└──────┬───────────────┘
       │
       ├──────────────────────────────┐
       ▼                              ▼
┌──────────────┐             ┌──────────────┐
│ TEMPORAL     │             │ DYNAMIC GRAPH│
│ ENCODER      │             │ ENCODER      │
│ (LSTM/Trans) │             │ (GAT/SAGE)   │
└──────┬───────┘             └──────┬───────┘
       │                              │
       └──────────┬───────────────────┘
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
        │ MODEL           │  z_(t+2) = f(z_(t+1))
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
│ MITRE ATT&CK │    │ EXPLAINABILITY│
│ MAPPING      │    │ ENGINE       │
└──────┬───────┘    └──────┬───────┘
       │                    │
       └─────────┬──────────┘
                 ▼
        ┌─────────────────┐
        │ RISK ENGINE     │  → risk score + level
        └────────┬────────┘
                 ▼
        ┌─────────────────┐
        │ FastAPI BACKEND │
        └────────┬────────┘
                 ▼
        ┌─────────────────┐
        │ SOC DASHBOARD   │  (React + TypeScript)
        └─────────────────┘
```

## Data Flow

```
raw/          →  adapters  →  interim/       →  features/     →  forecasts/
(binetflow,      (CTU13,      (normalised      (windowed,       (predictions,
 csv)            UNSW,        parquet)         engineered)      trajectories)
                 Generic)
```

## Key Design Decisions

1. **Adapters pattern** — each dataset format is isolated behind a common
   interface, making it trivial to add new data sources.
2. **Scenario-based splitting** — temporal leakage is prevented by never
   mixing data from the same attack scenario across train/val/test.
3. **Attack-stage abstraction** — raw dataset labels are mapped to a
   common vocabulary with explicit confidence, rather than assumed
   1:1 correspondence.
4. **Latent world model** — the central research contribution: learn a
   compressed representation of network state and predict its evolution.
