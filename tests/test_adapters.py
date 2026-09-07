"""Tests for dataset adapters — column mapping, normalisation, error handling."""

from __future__ import annotations

import tempfile
from pathlib import Path

import pandas as pd
import pytest

from ml.data.adapters.ctu13 import CTU13Adapter, _parse_label
from ml.data.adapters.unsw_nb15 import UNSWNB15Adapter, _normalize_attack_cat
from ml.data.adapters.generic_csv import GenericCSVAdapter, _auto_detect_columns
from ml.data.adapters.registry import get_adapter, list_adapters
from ml.data.schema import SCHEMA_COLUMNS


# =====================================================================
# CTU-13 Tests
# =====================================================================

class TestCTU13LabelParsing:

    def test_botnet_labels(self):
        assert _parse_label("flow=From-Botnet") == "Botnet"
        assert _parse_label("flow=To-Botnet") == "Botnet"
        assert _parse_label("Botnet") == "Botnet"

    def test_normal_labels(self):
        assert _parse_label("flow=From-Normal") == "Normal"

    def test_background_labels(self):
        assert _parse_label("flow=Background") == "Background"

    def test_unknown_labels(self):
        assert _parse_label("") == "Unknown"
        assert _parse_label(None) == "Unknown"
        assert _parse_label(123) == "Unknown"


class TestCTU13Adapter:

    def test_normalize_produces_schema_columns(self, synthetic_ctu13_df):
        adapter = CTU13Adapter(data_dir="data/raw/ctu13")
        norm = adapter.normalize(synthetic_ctu13_df)
        # All schema columns must be present (some may have extra cols)
        for col in SCHEMA_COLUMNS:
            assert col in norm.columns, f"Missing column: {col}"

    def test_normalize_timestamps_parsed(self, synthetic_ctu13_df):
        adapter = CTU13Adapter(data_dir="data/raw/ctu13")
        norm = adapter.normalize(synthetic_ctu13_df)
        assert pd.api.types.is_datetime64_any_dtype(norm["timestamp"])
        assert norm["timestamp"].notna().all()

    def test_normalize_attack_category(self, synthetic_ctu13_df):
        adapter = CTU13Adapter(data_dir="data/raw/ctu13")
        norm = adapter.normalize(synthetic_ctu13_df)
        cats = set(norm["attack_category"].unique())
        assert cats.issubset({"Botnet", "Normal", "Background", "Unknown"})

    def test_missing_dataset_graceful(self):
        adapter = CTU13Adapter(data_dir="nonexistent/path/ctu13")
        assert adapter.check_availability() is False

    def test_missing_dataset_raises(self):
        adapter = CTU13Adapter(data_dir="nonexistent/path/ctu13")
        with pytest.raises(FileNotFoundError, match="Dataset not found"):
            adapter.load()


# =====================================================================
# UNSW-NB15 Tests
# =====================================================================

class TestUNSWNB15Normalization:

    def test_attack_cat_normalization(self):
        assert _normalize_attack_cat("Exploits") == "Exploits"
        assert _normalize_attack_cat(" reconnaissance ") == "Reconnaissance"
        assert _normalize_attack_cat("DoS") == "DoS"
        assert _normalize_attack_cat("") == "Normal"
        assert _normalize_attack_cat(None) == "Normal"

    def test_normalize_produces_schema_columns(self, synthetic_unsw_df):
        adapter = UNSWNB15Adapter(data_dir="data/raw/unsw_nb15")
        norm = adapter.normalize(synthetic_unsw_df)
        for col in SCHEMA_COLUMNS:
            assert col in norm.columns, f"Missing column: {col}"

    def test_packets_summed(self, synthetic_unsw_df):
        adapter = UNSWNB15Adapter(data_dir="data/raw/unsw_nb15")
        norm = adapter.normalize(synthetic_unsw_df)
        # First row: spkts=10, dpkts=8 → 18
        assert int(norm.loc[0, "packets"]) == 18

    def test_bytes_summed(self, synthetic_unsw_df):
        adapter = UNSWNB15Adapter(data_dir="data/raw/unsw_nb15")
        norm = adapter.normalize(synthetic_unsw_df)
        # First row: sbytes=1200, dbytes=800 → 2000
        assert int(norm.loc[0, "bytes"]) == 2000

    def test_timestamp_from_unix(self, synthetic_unsw_df):
        adapter = UNSWNB15Adapter(data_dir="data/raw/unsw_nb15")
        norm = adapter.normalize(synthetic_unsw_df)
        assert pd.api.types.is_datetime64_any_dtype(norm["timestamp"])


# =====================================================================
# GenericCSV Tests
# =====================================================================

class TestGenericCSVAutoDetect:

    def test_auto_detect_standard_names(self):
        cols = ["src_ip", "dst_ip", "protocol", "timestamp", "label"]
        mapping = _auto_detect_columns(cols)
        assert mapping["src_ip"] == "src_ip"
        assert mapping["dst_ip"] == "dst_ip"
        assert mapping["protocol"] == "protocol"

    def test_auto_detect_alternate_names(self):
        cols = ["source_ip", "destination_ip", "proto", "time", "class"]
        mapping = _auto_detect_columns(cols)
        assert mapping["source_ip"] == "src_ip"
        assert mapping["destination_ip"] == "dst_ip"
        assert mapping["proto"] == "protocol"
        assert mapping["time"] == "timestamp"

    def test_load_from_csv_file(self, tmp_path):
        csv_file = tmp_path / "test.csv"
        csv_file.write_text(
            "timestamp,src_ip,dst_ip,protocol,label\n"
            "2023-01-01 10:00:00,10.0.0.1,10.0.0.2,tcp,normal\n"
        )
        adapter = GenericCSVAdapter(data_dir=csv_file)
        norm = adapter.load_and_normalize()
        assert len(norm) == 1
        assert "src_ip" in norm.columns


# =====================================================================
# Registry Tests
# =====================================================================

class TestAdapterRegistry:

    def test_list_adapters(self):
        adapters = list_adapters()
        assert "ctu13" in adapters
        assert "unsw_nb15" in adapters
        assert "generic" in adapters

    def test_get_adapter_valid(self):
        adapter = get_adapter("ctu13")
        assert isinstance(adapter, CTU13Adapter)

    def test_get_adapter_invalid(self):
        with pytest.raises(ValueError, match="Unknown dataset"):
            get_adapter("nonexistent_dataset")
