"""Tests for the normalised schema and attack state mapper."""

from __future__ import annotations

import pandas as pd
import pytest

from ml.data.schema import (
    SCHEMA_COLUMNS,
    AttackStage,
    compute_derived_fields,
    enforce_schema,
)
from ml.features.attack_state_mapper import AttackStateMapper


class TestSchema:

    def test_schema_column_count(self):
        assert len(SCHEMA_COLUMNS) == 16

    def test_enforce_schema_adds_missing_columns(self):
        df = pd.DataFrame({"timestamp": ["2023-01-01"], "src_ip": ["10.0.0.1"]})
        enforced = enforce_schema(df)
        for col in SCHEMA_COLUMNS:
            assert col in enforced.columns

    def test_enforce_schema_drops_extra_columns(self):
        df = pd.DataFrame({
            "timestamp": ["2023-01-01"],
            "src_ip": ["10.0.0.1"],
            "extra_column": [42],
        })
        enforced = enforce_schema(df)
        assert "extra_column" not in enforced.columns

    def test_compute_derived_flow_rate(self):
        df = pd.DataFrame({
            "flow_rate": [pd.NA, pd.NA],
            "packet_rate": [pd.NA, pd.NA],
            "bytes": [1000, 0],
            "packets": [10, 0],
            "duration": [2.0, 0.0],
        })
        result = compute_derived_fields(df)
        assert result.loc[0, "flow_rate"] == 500.0
        assert result.loc[0, "packet_rate"] == 5.0
        # Zero duration should NOT produce a value
        assert pd.isna(result.loc[1, "flow_rate"])


class TestAttackStage:

    def test_all_stages_defined(self):
        assert len(AttackStage) == 14

    def test_normal_is_member(self):
        assert AttackStage.NORMAL == "NORMAL"


class TestAttackStateMapper:

    def test_ctu13_botnet_mapping(self):
        mapper = AttackStateMapper(dataset="ctu13")
        result = mapper.map_label("Botnet")
        assert result.stage == AttackStage.COMMAND_AND_CONTROL
        assert 0 < result.confidence <= 1.0

    def test_ctu13_normal_mapping(self):
        mapper = AttackStateMapper(dataset="ctu13")
        result = mapper.map_label("Normal")
        assert result.stage == AttackStage.NORMAL

    def test_ctu13_unknown_label(self):
        mapper = AttackStateMapper(dataset="ctu13")
        result = mapper.map_label("SomethingRandom")
        assert result.stage == AttackStage.UNKNOWN
        assert result.confidence < 0.5

    def test_unsw_reconnaissance(self):
        mapper = AttackStateMapper(dataset="unsw_nb15")
        result = mapper.map_label("Reconnaissance")
        assert result.stage == AttackStage.RECONNAISSANCE
        assert result.technique_id == "T1595"

    def test_unsw_generic_is_unknown(self):
        mapper = AttackStateMapper(dataset="unsw_nb15")
        result = mapper.map_label("Generic")
        assert result.stage == AttackStage.UNKNOWN

    def test_map_column(self):
        mapper = AttackStateMapper(dataset="ctu13")
        series = pd.Series(["Botnet", "Normal", "Background"])
        result = mapper.map_column(series)
        assert "attack_stage" in result.columns
        assert "stage_confidence" in result.columns
        assert len(result) == 3

    def test_mapping_summary(self):
        mapper = AttackStateMapper(dataset="unsw_nb15")
        summary = mapper.get_mapping_summary()
        assert len(summary) > 0
        assert all("dataset_label" in s for s in summary)

    def test_unknown_dataset_maps_to_unknown(self):
        mapper = AttackStateMapper(dataset="nonexistent")
        result = mapper.map_label("anything")
        assert result.stage == AttackStage.UNKNOWN
