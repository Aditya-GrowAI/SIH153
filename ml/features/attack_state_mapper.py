"""
Attack-state abstraction layer.

Maps dataset-specific labels → observable behaviour → MITRE ATT&CK
technique → abstract attack stage, with explicit confidence scores
and evidence chains.

Every mapping is documented.  No mapping is blindly assumed.
"""

from __future__ import annotations

import logging
from dataclasses import dataclass, field
from typing import Optional

import pandas as pd

from ml.data.schema import AttackStage

logger = logging.getLogger(__name__)


# ── Mapping result ──────────────────────────────────────────────────

@dataclass
class StageMapping:
    """Result of mapping a dataset label to an abstract attack stage."""

    stage: AttackStage
    confidence: float
    technique_id: Optional[str] = None
    technique_name: Optional[str] = None
    evidence: list[str] = field(default_factory=list)


# ── CTU-13 label mappings ───────────────────────────────────────────
# CTU-13 labels: Botnet, Normal, Background
# Botnet traffic in CTU-13 spans multiple ATT&CK stages depending on
# the scenario's malware behaviour.  Without deeper flow analysis, we
# map conservatively.

_CTU13_MAP: dict[str, StageMapping] = {
    "normal": StageMapping(
        stage=AttackStage.NORMAL,
        confidence=0.95,
        evidence=["Flow labelled Normal by dataset authors"],
    ),
    "background": StageMapping(
        stage=AttackStage.NORMAL,
        confidence=0.70,
        evidence=[
            "Background traffic — not explicitly verified as benign",
            "May contain unlabelled malicious flows",
        ],
    ),
    "botnet": StageMapping(
        stage=AttackStage.COMMAND_AND_CONTROL,
        confidence=0.60,
        technique_id="T1071",
        technique_name="Application Layer Protocol",
        evidence=[
            "Botnet traffic typically involves C2 communication",
            "Specific stage depends on the malware's current action",
            "Confidence limited because CTU-13 does not distinguish "
            "attack phases within 'Botnet' label",
        ],
    ),
}

# ── UNSW-NB15 label mappings ────────────────────────────────────────
# UNSW-NB15 categories: Normal, Fuzzers, Analysis, Backdoors, DoS,
# Exploits, Generic, Reconnaissance, Shellcode, Worms

_UNSWNB15_MAP: dict[str, StageMapping] = {
    "normal": StageMapping(
        stage=AttackStage.NORMAL,
        confidence=0.95,
        evidence=["Labelled as benign traffic"],
    ),
    "reconnaissance": StageMapping(
        stage=AttackStage.RECONNAISSANCE,
        confidence=0.85,
        technique_id="T1595",
        technique_name="Active Scanning",
        evidence=[
            "UNSW-NB15 'Reconnaissance' category — port scans, host discovery",
        ],
    ),
    "fuzzers": StageMapping(
        stage=AttackStage.DISCOVERY,
        confidence=0.55,
        technique_id="T1046",
        technique_name="Network Service Discovery",
        evidence=[
            "Fuzz testing probes services to discover vulnerabilities",
            "Could also map to INITIAL_ACCESS — confidence is moderate",
        ],
    ),
    "analysis": StageMapping(
        stage=AttackStage.DISCOVERY,
        confidence=0.50,
        technique_id="T1046",
        technique_name="Network Service Discovery",
        evidence=[
            "Analysis attacks probe and analyse network responses",
            "Mapping is approximate — 'Analysis' is a broad category",
        ],
    ),
    "backdoors": StageMapping(
        stage=AttackStage.PERSISTENCE,
        confidence=0.75,
        technique_id="T1505",
        technique_name="Server Software Component",
        evidence=[
            "Backdoors establish persistent access channels",
        ],
    ),
    "dos": StageMapping(
        stage=AttackStage.IMPACT,
        confidence=0.80,
        technique_id="T1498",
        technique_name="Network Denial of Service",
        evidence=[
            "DoS attacks disrupt service availability",
        ],
    ),
    "exploits": StageMapping(
        stage=AttackStage.INITIAL_ACCESS,
        confidence=0.65,
        technique_id="T1190",
        technique_name="Exploit Public-Facing Application",
        evidence=[
            "Exploit traffic targets software vulnerabilities",
            "Could also be EXECUTION depending on exploit stage",
        ],
    ),
    "generic": StageMapping(
        stage=AttackStage.UNKNOWN,
        confidence=0.30,
        evidence=[
            "UNSW-NB15 'Generic' category is underspecified",
            "Cannot reliably map to a specific ATT&CK tactic",
        ],
    ),
    "shellcode": StageMapping(
        stage=AttackStage.EXECUTION,
        confidence=0.80,
        technique_id="T1059",
        technique_name="Command and Scripting Interpreter",
        evidence=[
            "Shellcode execution indicates code-execution stage",
        ],
    ),
    "worms": StageMapping(
        stage=AttackStage.LATERAL_MOVEMENT,
        confidence=0.70,
        technique_id="T1210",
        technique_name="Exploitation of Remote Services",
        evidence=[
            "Worms propagate across the network — lateral movement",
            "Also involves elements of EXECUTION and PERSISTENCE",
        ],
    ),
}


# ── Mapper class ────────────────────────────────────────────────────

class AttackStateMapper:
    """
    Map dataset labels to abstract attack stages.

    Supports per-dataset mapping tables.  Unknown labels are mapped to
    ``UNKNOWN`` with low confidence.
    """

    _DATASET_MAPS: dict[str, dict[str, StageMapping]] = {
        "ctu13": _CTU13_MAP,
        "unsw_nb15": _UNSWNB15_MAP,
    }

    def __init__(self, dataset: str = "ctu13") -> None:
        self.dataset = dataset.lower().replace("-", "_").strip()
        self.mapping_table = self._DATASET_MAPS.get(self.dataset, {})
        if not self.mapping_table:
            logger.warning(
                "No mapping table for dataset '%s' — all labels will map to UNKNOWN",
                self.dataset,
            )

    def map_label(self, label: str) -> StageMapping:
        """Map a single label string to a ``StageMapping``."""
        if not isinstance(label, str):
            return StageMapping(
                stage=AttackStage.UNKNOWN, confidence=0.0,
                evidence=["Non-string label"],
            )
        key = label.strip().lower()
        if key in self.mapping_table:
            return self.mapping_table[key]
        return StageMapping(
            stage=AttackStage.UNKNOWN,
            confidence=0.10,
            evidence=[f"Label '{label}' has no explicit mapping for {self.dataset}"],
        )

    def map_column(self, series: pd.Series) -> pd.DataFrame:
        """
        Map an entire column of labels.

        Returns a DataFrame with columns:
        ``attack_stage``, ``stage_confidence``, ``technique_id``.
        """
        results = series.apply(lambda x: self.map_label(str(x) if pd.notna(x) else ""))
        return pd.DataFrame({
            "attack_stage": results.apply(lambda m: m.stage.value),
            "stage_confidence": results.apply(lambda m: m.confidence),
            "technique_id": results.apply(lambda m: m.technique_id or ""),
        })

    def get_supported_stages(self) -> list[str]:
        """Return all stages that appear in this dataset's mapping."""
        return sorted({m.stage.value for m in self.mapping_table.values()})

    def get_mapping_summary(self) -> list[dict]:
        """Return a list of dicts summarising every mapping."""
        summary = []
        for label, mapping in sorted(self.mapping_table.items()):
            summary.append({
                "dataset_label": label,
                "attack_stage": mapping.stage.value,
                "confidence": mapping.confidence,
                "technique_id": mapping.technique_id,
                "technique_name": mapping.technique_name,
                "evidence": mapping.evidence,
            })
        return summary
