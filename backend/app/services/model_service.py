"""Memuat model sekali saat aplikasi dinyalakan, lalu menghitung kategori dan kontribusi SHAP."""

from __future__ import annotations

import joblib
import numpy as np
import shap

from app.core.config import settings
from app.schemas.inputs import PredictRequest, PredictResponse, ShapContribution
from app.services.feature_mapping import FEATURE_LABELS, FEATURE_ORDER, build_feature_frame

DISCLAIMER = (
    "Ini bukan alat diagnosis medis. Hasil hanya kategori risiko di atas atau di bawah "
    "ambang operasional model. Probabilitas model tidak terkalibrasi sebagai prevalensi "
    "absolut karena model dilatih dengan scale_pos_weight."
)


class ModelService:
    def __init__(self) -> None:
        self.model = joblib.load(settings.model_path)
        self.explainer = shap.TreeExplainer(self.model)
        self.threshold = settings.threshold

    def predict(self, request: PredictRequest) -> PredictResponse:
        frame = build_feature_frame(request)
        probability = float(self.model.predict_proba(frame)[0, 1])
        category = "di atas ambang" if probability >= self.threshold else "di bawah ambang"

        explanation = self.explainer(frame)
        contributions = np.asarray(explanation.values).reshape(-1)
        base_value = float(np.asarray(explanation.base_values).reshape(-1)[0])

        # Diurutkan dari kontribusi absolut terbesar; tanda +/- tetap dipertahankan.
        ordered = sorted(zip(FEATURE_ORDER, contributions), key=lambda item: abs(item[1]), reverse=True)
        return PredictResponse(
            category=category,
            threshold=self.threshold,
            shap_base_value=base_value,
            shap_contributions=[
                ShapContribution(feature=f, label=FEATURE_LABELS[f], contribution=float(c)) for f, c in ordered
            ],
            disclaimer=DISCLAIMER,
        )


_service: ModelService | None = None


def get_service() -> ModelService:
    global _service
    if _service is None:
        _service = ModelService()
    return _service
