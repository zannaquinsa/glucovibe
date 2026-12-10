"""Aplikasi FastAPI GlucoVibe.

Jalankan lokal:  uvicorn app.main:app --reload --port 8000
Dokumentasi API otomatis tersedia di http://127.0.0.1:8000/docs
"""

from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router
from app.core.config import settings
from app.services.model_service import get_service


@asynccontextmanager
async def lifespan(_: FastAPI):
    get_service()          # muat model dan SHAP explainer sekali saat server dinyalakan
    yield


app = FastAPI(
    title="GlucoVibe API",
    version=settings.app_version,
    description="Identifikasi awal self-reported diagnosed diabetes dengan XGBoost dan SHAP "
                "berdasarkan 10 variabel non-laboratorium BRFSS 2021-2024.",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
app.include_router(router)
