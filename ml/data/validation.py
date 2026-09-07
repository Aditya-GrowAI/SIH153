"""
Data validation pipeline for AEGIS-FORECAST.

Runs a battery of checks on a normalised DataFrame and produces a
structured ``ValidationReport``.
"""

from __future__ import annotations

import json
import logging
import re
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Optional

import numpy as np
import pandas as pd

logger = logging.getLogger(__name__)

# ── IPv4 regex (simple, intentionally permissive) ────────────────────

_IPV4_RE = re.compile(
    r"^(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)$"
)
_IPV6_COARSE_RE = re.compile(r"^[0-9a-fA-F:]+$")


def _is_valid_ip(ip: str) -> bool:
    if not isinstance(ip, str) or ip in ("", "nan", "None", "<NA>"):
        return False
    ip = ip.strip()
    return bool(_IPV4_RE.match(ip) or _IPV6_COARSE_RE.match(ip))


# ── Report structure ────────────────────────────────────────────────

@dataclass
class CheckResult:
    """Outcome of a single validation check."""

    name: str
    passed: bool
    severity: str = "warning"  # info | warning | error
    count: int = 0
    fraction: float = 0.0
    details: str = ""


@dataclass
class ValidationReport:
    """Aggregate of all validation checks."""

    dataset_name: str = ""
    total_rows: int = 0
    total_columns: int = 0
    checks: list[CheckResult] = field(default_factory=list)

    @property
    def passed(self) -> bool:
        return all(c.passed for c in self.checks if c.severity == "error")

    def to_dict(self) -> dict:
        d = asdict(self)
        d["overall_passed"] = self.passed
        return d

    def to_json(self, path: str | Path) -> None:
        p = Path(path)
        p.parent.mkdir(parents=True, exist_ok=True)
        with open(p, "w", encoding="utf-8") as f:
            json.dump(self.to_dict(), f, indent=2, default=str)
        logger.info("Validation report saved to %s", p)

    def to_markdown(self, path: str | Path) -> None:
        p = Path(path)
        p.parent.mkdir(parents=True, exist_ok=True)
        lines = [
            f"# Data Quality Report — {self.dataset_name}",
            "",
            f"**Rows:** {self.total_rows:,}  ",
            f"**Columns:** {self.total_columns}  ",
            f"**Overall:** {'✅ PASS' if self.passed else '❌ ISSUES FOUND'}",
            "",
            "| Check | Result | Count | Fraction | Severity | Details |",
            "|-------|--------|------:|----------|----------|---------|",
        ]
        for c in self.checks:
            icon = "✅" if c.passed else ("⚠️" if c.severity == "warning" else "❌")
            lines.append(
                f"| {c.name} | {icon} | {c.count:,} | {c.fraction:.2%} "
                f"| {c.severity} | {c.details} |"
            )
        with open(p, "w", encoding="utf-8") as f:
            f.write("\n".join(lines))
        logger.info("Markdown report saved to %s", p)


# ── Validator ───────────────────────────────────────────────────────

class DataValidator:
    """
    Run data-quality checks on a normalised DataFrame.

    Usage::

        validator = DataValidator(df, name="CTU-13")
        report = validator.run_all()
        report.to_json("reports/data_quality_report.json")
    """

    def __init__(self, df: pd.DataFrame, name: str = "unknown") -> None:
        self.df = df
        self.name = name
        self.n = len(df)

    def run_all(self) -> ValidationReport:
        report = ValidationReport(
            dataset_name=self.name,
            total_rows=self.n,
            total_columns=len(self.df.columns),
        )
        checks = [
            self._check_missing_timestamps,
            self._check_duplicate_flows,
            self._check_invalid_ips,
            self._check_invalid_ports,
            self._check_invalid_protocols,
            self._check_negative_durations,
            self._check_negative_bytes,
            self._check_inconsistent_labels,
            self._check_temporal_ordering,
            self._check_class_imbalance,
            self._check_duplicate_records,
        ]
        for check_fn in checks:
            result = check_fn()
            report.checks.append(result)
            level = "PASS" if result.passed else result.severity.upper()
            logger.info("[%s] %s — %s", level, result.name, result.details)
        return report

    # ── individual checks ────────────────────────────────────────────

    def _check_missing_timestamps(self) -> CheckResult:
        if "timestamp" not in self.df.columns:
            return CheckResult("Missing timestamps", False, "error", self.n, 1.0,
                               "timestamp column missing entirely")
        count = int(self.df["timestamp"].isna().sum())
        frac = count / max(self.n, 1)
        return CheckResult(
            "Missing timestamps", count == 0, "warning", count, frac,
            f"{count:,} rows with missing timestamps",
        )

    def _check_duplicate_flows(self) -> CheckResult:
        key_cols = [c for c in ("timestamp", "src_ip", "dst_ip", "src_port",
                                "dst_port", "protocol") if c in self.df.columns]
        if len(key_cols) < 3:
            return CheckResult("Duplicate flows", True, "info", 0, 0.0,
                               "Insufficient columns for duplicate check")
        count = int(self.df.duplicated(subset=key_cols, keep="first").sum())
        frac = count / max(self.n, 1)
        return CheckResult(
            "Duplicate flows", count == 0, "warning", count, frac,
            f"{count:,} duplicate flow records",
        )

    def _check_invalid_ips(self) -> CheckResult:
        bad = 0
        for col in ("src_ip", "dst_ip"):
            if col in self.df.columns:
                invalid = self.df[col].dropna().apply(lambda x: not _is_valid_ip(str(x)))
                bad += int(invalid.sum())
        frac = bad / max(self.n * 2, 1)  # two IP columns
        return CheckResult(
            "Invalid IPs", bad == 0, "warning", bad, frac,
            f"{bad:,} invalid IP addresses across src_ip/dst_ip",
        )

    def _check_invalid_ports(self) -> CheckResult:
        bad = 0
        for col in ("src_port", "dst_port"):
            if col in self.df.columns:
                vals = pd.to_numeric(self.df[col], errors="coerce")
                bad += int(((vals < 0) | (vals > 65535)).sum())
        frac = bad / max(self.n * 2, 1)
        return CheckResult(
            "Invalid ports", bad == 0, "warning", bad, frac,
            f"{bad:,} port values outside 0–65535",
        )

    def _check_invalid_protocols(self) -> CheckResult:
        known = {
            "tcp", "udp", "icmp", "igmp", "arp", "rarp", "ipv6",
            "gre", "esp", "ah", "sctp", "ospf", "rtp", "unas",
            "rtcp", "ipx/spx", "arp", "llc", "man",
        }
        if "protocol" not in self.df.columns:
            return CheckResult("Invalid protocols", True, "info", 0, 0.0,
                               "No protocol column")
        protos = self.df["protocol"].dropna().astype(str).str.strip().str.lower()
        unknown_mask = ~protos.isin(known)
        count = int(unknown_mask.sum())
        unique_unknown = protos[unknown_mask].unique()[:10].tolist()
        return CheckResult(
            "Invalid protocols", count == 0, "info", count,
            count / max(self.n, 1),
            f"{count:,} rows with uncommon protocols: {unique_unknown}",
        )

    def _check_negative_durations(self) -> CheckResult:
        if "duration" not in self.df.columns:
            return CheckResult("Negative durations", True, "info", 0, 0.0,
                               "No duration column")
        vals = pd.to_numeric(self.df["duration"], errors="coerce")
        count = int((vals < 0).sum())
        return CheckResult(
            "Negative durations", count == 0, "error", count,
            count / max(self.n, 1),
            f"{count:,} flows with negative duration",
        )

    def _check_negative_bytes(self) -> CheckResult:
        if "bytes" not in self.df.columns:
            return CheckResult("Negative byte counts", True, "info", 0, 0.0,
                               "No bytes column")
        vals = pd.to_numeric(self.df["bytes"], errors="coerce")
        count = int((vals < 0).sum())
        return CheckResult(
            "Negative byte counts", count == 0, "error", count,
            count / max(self.n, 1),
            f"{count:,} flows with negative byte counts",
        )

    def _check_inconsistent_labels(self) -> CheckResult:
        if "label" not in self.df.columns or "attack_category" not in self.df.columns:
            return CheckResult("Inconsistent labels", True, "info", 0, 0.0,
                               "Insufficient label columns for cross-check")
        # Normal label should map to Normal category and vice versa
        normal_label = self.df["label"].astype(str).str.lower().isin(
            ["normal", "0", "benign"]
        )
        normal_cat = self.df["attack_category"].astype(str).str.lower().isin(
            ["normal", "benign"]
        )
        mismatch = (normal_label != normal_cat)
        count = int(mismatch.sum())
        return CheckResult(
            "Inconsistent labels", count == 0, "warning", count,
            count / max(self.n, 1),
            f"{count:,} rows where label and attack_category disagree on normal/attack",
        )

    def _check_temporal_ordering(self) -> CheckResult:
        if "timestamp" not in self.df.columns:
            return CheckResult("Temporal ordering", True, "info", 0, 0.0,
                               "No timestamp column")
        ts = self.df["timestamp"].dropna()
        if len(ts) < 2:
            return CheckResult("Temporal ordering", True, "info", 0, 0.0,
                               "Fewer than 2 valid timestamps")
        out_of_order = int((ts.diff().dt.total_seconds().dropna() < 0).sum())
        frac = out_of_order / max(len(ts), 1)
        return CheckResult(
            "Temporal ordering", out_of_order == 0, "info", out_of_order, frac,
            f"{out_of_order:,} rows break temporal ordering "
            f"(may be normal for multi-source captures)",
        )

    def _check_class_imbalance(self) -> CheckResult:
        if "attack_category" not in self.df.columns:
            return CheckResult("Class imbalance", True, "info", 0, 0.0,
                               "No attack_category column")
        dist = self.df["attack_category"].value_counts(normalize=True)
        max_frac = float(dist.max())
        min_frac = float(dist.min())
        ratio = max_frac / max(min_frac, 1e-9)
        severe = ratio > 100
        return CheckResult(
            "Class imbalance", not severe, "warning" if severe else "info",
            int(ratio), 0.0,
            f"Imbalance ratio (max/min class): {ratio:.1f}×  "
            f"Largest class: {dist.idxmax()} ({max_frac:.1%})",
        )

    def _check_duplicate_records(self) -> CheckResult:
        count = int(self.df.duplicated(keep="first").sum())
        frac = count / max(self.n, 1)
        return CheckResult(
            "Duplicate records", count == 0, "warning", count, frac,
            f"{count:,} fully-duplicate rows",
        )
