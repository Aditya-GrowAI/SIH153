# Data Pipeline

## Overview

The data pipeline transforms raw network traffic captures into temporal
forecasting examples suitable for training.

```
Stage 1        Stage 2           Stage 3              Stage 4
RAW DATA  →  NORMALISED  →  VALIDATED + MAPPED  →  FORECASTING DATASET
```

## Stage 1 — Raw Ingestion

Dataset adapters load source-specific file formats:

| Dataset    | Format       | Adapter            |
|------------|--------------|--------------------|
| CTU-13     | `.binetflow` | `CTU13Adapter`     |
| UNSW-NB15  | `.csv`       | `UNSWNB15Adapter`  |
| Custom     | `.csv`       | `GenericCSVAdapter` |

## Stage 2 — Normalisation

All adapters output a DataFrame with the canonical schema:

```
timestamp, src_ip, dst_ip, src_port, dst_port, protocol,
duration, packets, bytes, flow_rate, packet_rate,
connection_state, label, scenario, attack_category, attack_stage
```

Missing fields are represented as `pd.NA`, never fabricated.

## Stage 3 — Validation & Mapping

`DataValidator` runs 11 checks and produces a quality report.

`AttackStateMapper` maps `attack_category` → abstract `attack_stage`
with confidence scores.

## Stage 4 — Forecasting Dataset (Phase 3)

*Not yet implemented.*

Will transform validated data into temporal windows:
- Input: feature vectors from `t-N` to `t`
- Target: attack state at `t+1`, `t+2`, … `t+K`

Splitting will enforce scenario-based or chronological separation to
prevent temporal leakage.

## Running the Pipeline

```bash
# Prepare and validate a dataset
python scripts/prepare_data.py --dataset ctu13

# Explore the data visually
python scripts/explore_data.py --dataset ctu13
```

Output locations:
- `data/interim/` — normalised Parquet files
- `reports/` — quality reports (JSON + Markdown)
- `reports/figures/` — exploration plots
