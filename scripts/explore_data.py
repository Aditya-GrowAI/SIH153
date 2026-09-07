"""
AEGIS-FORECAST — Data Exploration Script

Generates analysis plots that answer forecasting-relevant questions.
Outputs go to ``reports/figures/``.

Usage::

    python scripts/explore_data.py --dataset ctu13
    python scripts/explore_data.py --dataset unsw_nb15
    python scripts/explore_data.py --dataset generic --path data/raw/my.csv

Each plot is annotated with the question it addresses.
"""

from __future__ import annotations

import argparse
import logging
import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")  # non-interactive backend
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

# ── project imports ──────────────────────────────────────────────────

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from ml.data.adapters.registry import get_adapter

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO, format="%(levelname)s  %(message)s")

FIGURES_DIR = Path("reports/figures")


# ── Plotting helpers ────────────────────────────────────────────────

def _save(fig: plt.Figure, name: str) -> None:
    FIGURES_DIR.mkdir(parents=True, exist_ok=True)
    path = FIGURES_DIR / f"{name}.png"
    fig.savefig(path, dpi=150, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    logger.info("Saved: %s", path)


# ── Plot functions ──────────────────────────────────────────────────

def plot_traffic_volume_over_time(df: pd.DataFrame, prefix: str) -> None:
    """Q: How does traffic volume change over time? Are there temporal
    patterns that a forecasting model should capture?"""
    if "timestamp" not in df.columns or df["timestamp"].isna().all():
        logger.warning("Skipping traffic-volume plot: no valid timestamps")
        return
    ts = df.set_index("timestamp").resample("1min").size()
    fig, ax = plt.subplots(figsize=(14, 4))
    ax.plot(ts.index, ts.values, linewidth=0.5, color="#3b82f6")
    ax.set_title("Traffic Volume Over Time (1-min bins)", fontsize=12)
    ax.set_xlabel("Time")
    ax.set_ylabel("Flow count")
    ax.grid(alpha=0.3)
    _save(fig, f"{prefix}_traffic_volume")


def plot_attack_distribution(df: pd.DataFrame, prefix: str) -> None:
    """Q: What is the class distribution? How imbalanced is the data?"""
    if "attack_category" not in df.columns:
        return
    counts = df["attack_category"].value_counts()
    fig, ax = plt.subplots(figsize=(10, 5))
    bars = ax.barh(counts.index.astype(str), counts.values, color="#6366f1")
    ax.set_title("Attack Category Distribution", fontsize=12)
    ax.set_xlabel("Flow count")
    for bar, v in zip(bars, counts.values):
        ax.text(v + counts.max() * 0.01, bar.get_y() + bar.get_height() / 2,
                f"{v:,}", va="center", fontsize=8)
    ax.grid(axis="x", alpha=0.3)
    _save(fig, f"{prefix}_attack_distribution")


def plot_attack_duration(df: pd.DataFrame, prefix: str) -> None:
    """Q: Do attacks have different duration profiles than normal traffic?
    If so, duration statistics per window are a useful feature."""
    if "duration" not in df.columns or "attack_category" not in df.columns:
        return
    cats = df["attack_category"].unique()
    fig, ax = plt.subplots(figsize=(10, 5))
    data_to_plot = []
    labels_to_plot = []
    for cat in sorted(cats):
        vals = df.loc[df["attack_category"] == cat, "duration"].dropna()
        if len(vals) > 0:
            # Clip for readability
            data_to_plot.append(vals.clip(upper=vals.quantile(0.95)))
            labels_to_plot.append(str(cat))
    if data_to_plot:
        ax.boxplot(data_to_plot, labels=labels_to_plot, vert=True, showfliers=False)
        ax.set_title("Flow Duration by Attack Category (clipped at P95)", fontsize=12)
        ax.set_ylabel("Duration (seconds)")
        plt.xticks(rotation=45, ha="right")
    _save(fig, f"{prefix}_attack_duration")


def plot_protocol_distribution(df: pd.DataFrame, prefix: str) -> None:
    """Q: Which protocols dominate? Protocol shifts may signal attacks."""
    if "protocol" not in df.columns:
        return
    counts = df["protocol"].value_counts().head(10)
    fig, ax = plt.subplots(figsize=(8, 4))
    ax.bar(counts.index.astype(str), counts.values, color="#f59e0b")
    ax.set_title("Top 10 Protocols", fontsize=12)
    ax.set_ylabel("Flow count")
    ax.grid(axis="y", alpha=0.3)
    _save(fig, f"{prefix}_protocol_distribution")


def plot_top_sources_destinations(df: pd.DataFrame, prefix: str) -> None:
    """Q: Which hosts are most active? Persistent high-activity hosts may
    be C2 servers or scanning bots."""
    for col, label in [("src_ip", "Source"), ("dst_ip", "Destination")]:
        if col not in df.columns:
            continue
        counts = df[col].value_counts().head(15)
        fig, ax = plt.subplots(figsize=(10, 5))
        ax.barh(counts.index.astype(str), counts.values, color="#10b981")
        ax.set_title(f"Top 15 {label} IPs", fontsize=12)
        ax.set_xlabel("Flow count")
        ax.invert_yaxis()
        ax.grid(axis="x", alpha=0.3)
        _save(fig, f"{prefix}_top_{label.lower()}_ips")


def plot_port_distribution(df: pd.DataFrame, prefix: str) -> None:
    """Q: Are there unusual destination ports? Rare ports may indicate
    C2 or lateral movement."""
    if "dst_port" not in df.columns:
        return
    ports = pd.to_numeric(df["dst_port"], errors="coerce").dropna()
    counts = ports.value_counts().head(20)
    fig, ax = plt.subplots(figsize=(10, 5))
    ax.bar(counts.index.astype(str), counts.values, color="#ec4899")
    ax.set_title("Top 20 Destination Ports", fontsize=12)
    ax.set_ylabel("Flow count")
    plt.xticks(rotation=45, ha="right")
    ax.grid(axis="y", alpha=0.3)
    _save(fig, f"{prefix}_port_distribution")


def plot_attack_over_time(df: pd.DataFrame, prefix: str) -> None:
    """Q: How does attack activity evolve temporally? This directly
    informs whether temporal modelling is warranted."""
    if "timestamp" not in df.columns or "attack_category" not in df.columns:
        return
    if df["timestamp"].isna().all():
        return
    attack_df = df[df["attack_category"] != "Normal"].copy()
    if len(attack_df) == 0:
        return
    ts = attack_df.set_index("timestamp").resample("1min").size()
    fig, ax = plt.subplots(figsize=(14, 4))
    ax.fill_between(ts.index, ts.values, alpha=0.6, color="#ef4444")
    ax.set_title("Attack Flow Volume Over Time (1-min bins)", fontsize=12)
    ax.set_xlabel("Time")
    ax.set_ylabel("Attack flows")
    ax.grid(alpha=0.3)
    _save(fig, f"{prefix}_attack_over_time")


# ── Main ────────────────────────────────────────────────────────────

def explore(dataset: str, path: str | None = None, scenario: str | None = None) -> None:
    kwargs = {}
    if path:
        kwargs["data_dir"] = path

    adapter = get_adapter(dataset, scenario=scenario, **kwargs)

    if not adapter.check_availability():
        logger.error(
            "Dataset '%s' not found at expected location.\n"
            "Please consult data/raw/README.md for instructions.",
            dataset,
        )
        return

    logger.info("Loading and normalising %s …", dataset)
    df = adapter.load_and_normalize()
    meta = adapter.get_metadata()
    logger.info("Dataset: %s | Rows: %d | Columns: %d", meta.name, meta.row_count, meta.column_count)

    prefix = dataset.lower().replace("-", "_")

    plot_traffic_volume_over_time(df, prefix)
    plot_attack_distribution(df, prefix)
    plot_attack_duration(df, prefix)
    plot_protocol_distribution(df, prefix)
    plot_top_sources_destinations(df, prefix)
    plot_port_distribution(df, prefix)
    plot_attack_over_time(df, prefix)

    logger.info("Exploration complete. Figures saved to %s", FIGURES_DIR)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="AEGIS-FORECAST — Data Exploration",
    )
    parser.add_argument(
        "--dataset", required=True,
        help="Dataset name: ctu13, unsw_nb15, generic",
    )
    parser.add_argument("--path", default=None, help="Override data directory / file path")
    parser.add_argument("--scenario", default=None, help="Scenario filter (optional)")
    args = parser.parse_args()
    explore(args.dataset, args.path, args.scenario)


if __name__ == "__main__":
    main()
