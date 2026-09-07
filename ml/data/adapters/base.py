"""
Abstract base class for all dataset adapters.

Every concrete adapter must implement ``load``, ``normalize``, and
``get_metadata``.  The contract:

1.  ``load()``       → raw ``pd.DataFrame`` directly from source files.
2.  ``normalize()``  → DataFrame conforming to ``SCHEMA_COLUMNS``.
3.  ``get_metadata()`` → ``DatasetMetadata`` summary.
"""

from __future__ import annotations

import logging
from abc import ABC, abstractmethod
from pathlib import Path
from typing import Optional

import pandas as pd

from ml.data.schema import (
    DatasetMetadata,
    SCHEMA_COLUMNS,
    compute_derived_fields,
    enforce_schema,
)

logger = logging.getLogger(__name__)


class DatasetAdapter(ABC):
    """Base class that every dataset adapter extends."""

    def __init__(self, data_dir: str | Path, scenario: Optional[str] = None) -> None:
        self.data_dir = Path(data_dir)
        self.scenario = scenario
        self._raw_df: Optional[pd.DataFrame] = None
        self._normalized_df: Optional[pd.DataFrame] = None

    # ── public API ───────────────────────────────────────────────────

    @abstractmethod
    def load(self) -> pd.DataFrame:
        """Load the raw dataset from disk and return it *unchanged*."""
        ...

    @abstractmethod
    def normalize(self, df: Optional[pd.DataFrame] = None) -> pd.DataFrame:
        """Map source-specific columns to the canonical schema."""
        ...

    @abstractmethod
    def get_metadata(self) -> DatasetMetadata:
        """Return a lightweight summary of the loaded dataset."""
        ...

    # ── convenience ──────────────────────────────────────────────────

    def load_and_normalize(self) -> pd.DataFrame:
        """
        End-to-end: load → normalize → enforce schema → derive fields.
        """
        raw = self.load()
        self._raw_df = raw
        logger.info("Loaded %d raw rows from %s", len(raw), self.data_dir)

        norm = self.normalize(raw)
        norm = enforce_schema(norm)
        norm = compute_derived_fields(norm)
        self._normalized_df = norm
        logger.info("Normalized to %d rows × %d columns", *norm.shape)
        return norm

    def check_availability(self) -> bool:
        """Return True if the expected data directory/files exist."""
        if not self.data_dir.exists():
            logger.warning("Data directory not found: %s", self.data_dir)
            return False
        return True

    def _assert_available(self) -> None:
        """Raise FileNotFoundError with a helpful message."""
        if not self.check_availability():
            raise FileNotFoundError(
                f"Dataset not found at {self.data_dir}.\n"
                f"Please consult data/raw/README.md for download instructions."
            )
