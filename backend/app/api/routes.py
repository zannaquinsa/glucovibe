"""Endpoint API: GET /health dan POST /predict."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.core.config import settings
from app.schemas.inputs import HealthResponse, PredictRequest, PredictResponse
from app.services.model_service import get_service

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    service = get_service()
    return HealthResponse(
        status="ok",
        model_loaded=service.model is not None,
        explainer_loaded=service.explainer is not None,
        threshold=service.threshold,
        version=settings.app_version,
    )


@router.post("/predict", response_model=PredictResponse)
def predict(request: PredictRequest) -> PredictResponse:
    try:
        return get_service().predict(request)
    except ValueError as exc:      # misalnya BMI di luar rentang 12-70
        raise HTTPException(status_code=422, detail=str(exc)) from exc
