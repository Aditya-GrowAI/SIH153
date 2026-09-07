"""
Adapter registry — factory for creating the right adapter by name.
"""

from __future__ import annotations

from pathlib import Path
from typing import Optional

from ml.data.adapters.base import DatasetAdapter
from ml.data.adapters.ctu13 import CTU13Adapter
from ml.data.adapters.unsw_nb15 import UNSWNB15Adapter
from ml.data.adapters.generic_csv import GenericCSVAdapter

_REGISTRY: dict[str, type[DatasetAdapter]] = {
    "ctu13": CTU13Adapter,
    "unsw_nb15": UNSWNB15Adapter,
    "generic": GenericCSVAdapter,
}


def get_adapter(
    name: str,
    data_dir: Optional[str | Path] = None,
    scenario: Optional[str] = None,
    **kwargs,
) -> DatasetAdapter:
    """
    Instantiate a dataset adapter by name.

    Parameters
    ----------
    name : one of ``ctu13``, ``unsw_nb15``, ``generic``.
    data_dir : override the default data directory.
    scenario : optional scenario / file filter.
    **kwargs : forwarded to the adapter constructor.

    Returns
    -------
    DatasetAdapter
    """
    key = name.lower().replace("-", "_").strip()
    if key not in _REGISTRY:
        available = ", ".join(sorted(_REGISTRY.keys()))
        raise ValueError(
            f"Unknown dataset '{name}'. Available adapters: {available}"
        )
    cls = _REGISTRY[key]
    init_kwargs: dict = {"scenario": scenario, **kwargs}
    if data_dir is not None:
        init_kwargs["data_dir"] = data_dir
    return cls(**init_kwargs)


def list_adapters() -> list[str]:
    """Return names of all registered adapters."""
    return sorted(_REGISTRY.keys())
