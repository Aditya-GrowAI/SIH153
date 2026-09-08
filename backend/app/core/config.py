"""
Backend configuration settings.
"""

from __future__ import annotations

import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "AEGIS-FORECAST API"
    API_V1_STR: str = "/api/v1"
    
    # Model Artifact Path (defaults to models/ctu13_lstm_forecaster or env override)
    MODEL_DIR: str = os.getenv("AEGIS_MODEL_PATH", "models/ctu13_lstm_forecaster")
    
    # CORS
    BACKEND_CORS_ORIGINS: list[str] = ["*"]

    model_config = SettingsConfigDict(case_sensitive=True, env_file=".env", extra="ignore")


settings = Settings()
