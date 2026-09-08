"""
Pydantic schemas for network flow telemetry and forecast responses.
"""

from __future__ import annotations

from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class FlowTelemetryItem(BaseModel):
    timestamp: Optional[str] = None
    src_ip: Optional[str] = "192.168.1.100"
    dst_ip: Optional[str] = "10.0.0.1"
    src_port: Optional[int] = 49152
    dst_port: Optional[int] = 80
    protocol: Optional[str] = "tcp"
    duration: float = Field(default=0.1, ge=0.0)
    packets: int = Field(default=1, ge=0)
    bytes: int = Field(default=64, ge=0)
    connection_state: Optional[str] = None


class ForecastWindowRequest(BaseModel):
    flows: List[FlowTelemetryItem] = Field(
        ...,
        min_length=1,
        description="Temporal sequence of consecutive network flows in chronological order",
    )


class TrajectoryStep(BaseModel):
    step: int
    predicted_stage: str
    confidence: float


class ForecastResponse(BaseModel):
    predicted_stage: str
    confidence: float
    probabilities: Dict[str, float]
    trajectory: List[TrajectoryStep]
    risk_score: float
    risk_level: str
    lead_time_seconds: int
    window_size: int


class ModelInfoResponse(BaseModel):
    model_name: str
    model_type: str
    is_loaded: bool
    model_dir: str
    num_features: Optional[int] = None
    num_classes: Optional[int] = None
    exported_at: Optional[str] = None
    metrics: Optional[Dict[str, Any]] = None
