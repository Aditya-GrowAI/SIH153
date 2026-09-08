"""Tests for the data validation pipeline."""

from __future__ import annotations

import json
import pandas as pd
import pytest

from ml.data.validation import DataValidator, _is_valid_ip


class TestIPValidation:

    def test_valid_ipv4(self):
        assert _is_valid_ip("10.0.0.1")
        assert _is_valid_ip("192.168.1.1")
        assert _is_valid_ip("255.255.255.255")
        assert _is_valid_ip("0.0.0.0")

    def test_invalid_ipv4(self):
        assert not _is_valid_ip("999.999.999.999")
        assert not _is_valid_ip("not_an_ip")
        assert not _is_valid_ip("")
        assert not _is_valid_ip(None)
        assert not _is_valid_ip("nan")

    def test_valid_ipv6_coarse(self):
        assert _is_valid_ip("::1")
        assert _is_valid_ip("fe80::1")


class TestDataValidator:

    def test_full_validation_runs(self, synthetic_normalized_df):
        validator = DataValidator(synthetic_normalized_df, name="test")
        report = validator.run_all()
        assert report.dataset_name == "test"
        assert report.total_rows == 4
        assert len(report.checks) == 11

    def test_detects_negative_duration(self, synthetic_normalized_df):
        validator = DataValidator(synthetic_normalized_df, name="test")
        report = validator.run_all()
        dur_check = next(c for c in report.checks if c.name == "Negative durations")
        assert dur_check.count == 1
        assert not dur_check.passed

    def test_detects_invalid_ip(self, synthetic_normalized_df):
        validator = DataValidator(synthetic_normalized_df, name="test")
        report = validator.run_all()
        ip_check = next(c for c in report.checks if c.name == "Invalid IPs")
        assert ip_check.count >= 1

    def test_report_to_json(self, synthetic_normalized_df, tmp_path):
        validator = DataValidator(synthetic_normalized_df, name="test")
        report = validator.run_all()
        json_path = tmp_path / "report.json"
        report.to_json(json_path)
        assert json_path.exists()
        data = json.loads(json_path.read_text())
        assert "checks" in data
        assert "overall_passed" in data

    def test_report_to_markdown(self, synthetic_normalized_df, tmp_path):
        validator = DataValidator(synthetic_normalized_df, name="test")
        report = validator.run_all()
        md_path = tmp_path / "report.md"
        report.to_markdown(md_path)
        assert md_path.exists()
        content = md_path.read_text(encoding="utf-8")
        assert "Data Quality Report" in content

    def test_empty_dataframe(self):
        df = pd.DataFrame(columns=["timestamp", "src_ip", "dst_ip"])
        validator = DataValidator(df, name="empty")
        report = validator.run_all()
        # Should not crash
        assert report.total_rows == 0
