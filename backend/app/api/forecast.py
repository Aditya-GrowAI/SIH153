"""
FastAPI route handlers for network attack forecasting.
"""

from __future__ import annotations

from typing import Any, Dict
from fastapi import APIRouter, HTTPException, status

from backend.app.schemas.forecast import (
    FlowTelemetryItem,
    ForecastResponse,
    ForecastWindowRequest,
    ModelInfoResponse,
)
from backend.app.services.forecast_service import forecast_service

router = APIRouter(prefix="/forecast", tags=["Forecasting"])


@router.get("/info", response_model=ModelInfoResponse)
async def get_model_info() -> Dict[str, Any]:
    """Returns status and metadata of the currently loaded model artifact."""
    return forecast_service.get_info()


@router.post("/window", response_model=ForecastResponse)
async def forecast_window(request: ForecastWindowRequest) -> Dict[str, Any]:
    """
    Predicts the next attack stage and multi-step trajectory given a temporal window of flows.
    """
    if not forecast_service.is_ready:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "No trained model artifact is loaded. "
                "Train the model using notebooks/02_train_colab_kaggle.ipynb and place the artifact in the models/ directory."
            ),
        )

    try:
        flow_dicts = [item.model_dump() for item in request.flows]
        result = forecast_service.forecast_window(flow_dicts)
        return result
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/flow", response_model=ForecastResponse)
async def forecast_single_flow(item: FlowTelemetryItem) -> Dict[str, Any]:
    """
    Convenience endpoint: predicts given a single current flow (window size 1).
    """
    return await forecast_window(ForecastWindowRequest(flows=[item]))
