"""Pengaturan backend yang dapat diubah lewat environment variable."""

from __future__ import annotations

import json
import os
from pathlib import Path

MODEL_DIR = Path(__file__).resolve().parents[2] / "model"


class Settings:
    def __init__(self) -> None:
        self.model_path = Path(os.getenv("MODEL_PATH", MODEL_DIR / "xgboost_tuned.joblib"))
        threshold_file = Path(os.getenv("THRESHOLD_PATH", MODEL_DIR / "ambang_operasional.json"))
        # Ambang dibaca dari hasil tahap 07 pipeline; dapat ditimpa dengan PREDICTION_THRESHOLD.
        default_threshold = json.loads(threshold_file.read_text())["ambang_probabilitas"]
        self.threshold = float(os.getenv("PREDICTION_THRESHOLD", default_threshold))
        self.allowed_origins = [
            origin.strip()
            for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
            if origin.strip()
        ]
        self.app_version = "1.0.0"


settings = Settings()
