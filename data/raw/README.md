# Dataset Placement Guide

This directory holds raw, unprocessed datasets. **Do not commit data files
to version control** — they are excluded by `.gitignore`.

---

## Supported Datasets

### 1. CTU-13 (Botnet Traffic)

**Download:** <https://www.stratosphereips.org/datasets-ctu13>

Each scenario is a `.binetflow` CSV file. Place them in:

```
data/raw/ctu13/
├── scenario_1.binetflow   (or capture20110810.binetflow, etc.)
├── scenario_2.binetflow
├── …
└── scenario_13.binetflow
```

**Columns expected:** `StartTime, Dur, Proto, SrcAddr, Sport, Dir, DstAddr, Dport, State, sTos, dTos, TotPkts, TotBytes, SrcBytes, Label`

**Tip:** Kaggle also hosts pre-processed CSV versions — either format works.

---

### 2. UNSW-NB15 (Network Intrusion)

**Download:** <https://research.unsw.edu.au/projects/unsw-nb15-dataset>

Place the CSV data files in:

```
data/raw/unsw_nb15/
├── UNSW-NB15_1.csv
├── UNSW-NB15_2.csv
├── UNSW-NB15_3.csv
├── UNSW-NB15_4.csv
└── (optional) UNSW_NB15_training-set.csv
└── (optional) UNSW_NB15_testing-set.csv
```

**Do NOT place** `UNSW-NB15_features.csv` or `UNSW-NB15_GT.csv` in this
directory — they are metadata files, not flow data.

---

### 3. CTU-SME-11 (Enterprise Traffic)

**Download:** <https://www.stratosphereips.org/datasets-ctu-sme-11>

Place CSV/binetflow files in:

```
data/raw/ctu_sme/
└── *.csv or *.binetflow
```

---

### 4. Custom / User-Provided CSV

Place any CSV with network flow data in a directory of your choice and
run:

```bash
python scripts/prepare_data.py --dataset generic --path data/raw/my_data.csv
```

The adapter will attempt to auto-detect standard column names.

---

## After Placement

Run the preparation pipeline:

```bash
python scripts/prepare_data.py --dataset ctu13
```

This will:
1. Load and normalise the data
2. Run data-quality validation
3. Map attack stages
4. Save normalised output to `data/interim/`
5. Generate a quality report in `reports/`

If the dataset is missing, the script will display clear instructions
instead of crashing.
