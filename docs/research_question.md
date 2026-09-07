# Research Question

## Primary Research Question

> Can a temporal-graph model forecast attacker progression through
> observable network states earlier than conventional network intrusion
> classifiers?

## Hypothesis

A model that jointly encodes temporal patterns (via LSTM/Transformer)
and communication-graph structure (via GNN) into a latent network-state
representation can predict the **next attack stage** with measurably
greater lead time than:

1. Static feature-based classifiers (RF, XGBoost)
2. Temporal-only models (LSTM, Transformer)
3. Graph-only models (GNN)

## Independent Variables

- Model architecture (baseline / LSTM / Transformer / GNN / Fused / World Model)
- Lookback window size
- Forecast horizon
- Feature families included
- Dataset and scenario

## Dependent Variables

- Next-state prediction accuracy
- Multi-step trajectory accuracy
- Forecast lead time (seconds/minutes before confirmed attack)
- Macro-F1 score
- Calibration error

## Baselines

| Model               | Type     |
|---------------------|----------|
| Majority class      | Naive    |
| Logistic Regression | Linear   |
| Random Forest       | Ensemble |
| XGBoost             | Ensemble |

## Experimental Setup

1. Datasets: CTU-13 (13 scenarios), UNSW-NB15
2. Splitting: scenario-based chronological — no temporal leakage
3. Windowing: configurable (default 60s windows, 10 lookback, 3 horizon)
4. Seeds: fixed (42) for reproducibility
5. Metrics: accuracy, macro-F1, next-state accuracy, 3-step accuracy,
   mean/median lead time, ECE

## Expected Findings

*No results claimed until experiments are run.*

Theoretically, the fused temporal-graph model should outperform baselines
on forecasting metrics (especially lead time) because:

- Temporal context captures attack-phase transitions
- Graph context captures lateral movement and communication anomalies
- The combination should detect multi-step progressions earlier

## Threats to Validity

1. **Label granularity** — CTU-13 only labels traffic as Botnet/Normal/
   Background, limiting attack-stage ground truth.
2. **Temporal resolution** — aggregating flows into windows loses
   sub-second timing information.
3. **Dataset age** — CTU-13 (2011) and UNSW-NB15 (2015) may not reflect
   modern attack patterns.
4. **Mapping confidence** — the attack-stage abstraction introduces
   additional uncertainty through imperfect label-to-stage mappings.
5. **Class imbalance** — attack windows are rare compared to normal windows,
   which may bias evaluation.
