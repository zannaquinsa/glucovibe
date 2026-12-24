"""Pengujian backend.

1. Pemetaan fitur (urutan kolom, tipe data, BMI, kelompok usia).
2. Validasi masukan (HTTP 422 untuk umur < 18 dan BMI tidak wajar).
3. Paritas: 1.000 baris data uji diubah menjadi isian formulir, dikirim ke POST /predict,
   lalu skor SHAP (nilai dasar + kontribusi) dibandingkan dengan skor log-odds model
   langsung pada baris aslinya. Selisih absolut margin harus di bawah 0,0001 dan kategori harus sama.

Jalankan dari folder backend:  python -m pytest -q
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pandas as pd
import pytest
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "pipeline"))

from app.main import app  # noqa: E402
from app.schemas.inputs import PredictRequest  # noqa: E402
from app.services.feature_mapping import (EDUCATION_MAP, EMPLOYMENT_MAP, FEATURE_ORDER,  # noqa: E402
                                          GENERAL_HEALTH_MAP, INCOME_MAP, PHYSICAL_ACTIVITY_MAP, SEX_MAP,
                                          SMOKING_MAP, age_to_five_year_group, build_feature_frame)
from app.services.model_service import get_service  # noqa: E402

TEST_PARQUET = ROOT / "data" / "processed" / "03_data_uji.parquet"
REPRESENTATIVE_AGE = {1: 20, **{code: 25 + (code - 2) * 5 + 2 for code in range(2, 13)}, 13: 85}
HEIGHT_CM = 150.0

VALID = {
    "jenis_kelamin": "Laki-laki", "umur": 30, "tinggi_cm": 170, "berat_kg": 70,
    "status_merokok": "Tidak pernah merokok", "aktivitas_fisik": "Ya", "kesehatan_umum": "Baik",
    "hari_kesehatan_fisik_tidak_baik": 0, "pendidikan": "SMA/SMK/GED", "pekerjaan": "Bekerja (upah)",
    "pendapatan": "35k-<50k USD",
}


def inverse(mapping: dict) -> dict:
    return {v: k for k, v in mapping.items()}


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def test_feature_frame():
    frame = build_feature_frame(PredictRequest(**VALID))
    assert list(frame.columns) == FEATURE_ORDER
    assert frame["SEXVAR"].dtype.name == "category"
    assert frame["EMPLOY1"].dtype.name == "category"
    assert abs(frame["_BMI5"].iloc[0] - 70 / 1.7 ** 2) < 1e-10


@pytest.mark.parametrize("age,code", [(18, 1), (24, 1), (25, 2), (29, 2), (30, 3), (79, 12), (80, 13), (99, 13)])
def test_age_groups(age, code):
    assert age_to_five_year_group(age) == code


@pytest.mark.parametrize("override", [{"umur": 17}, {"tinggi_cm": 100, "berat_kg": 250}, {"tinggi_cm": 250, "berat_kg": 30}])
def test_invalid_input_returns_422(client, override):
    assert client.post("/predict", json={**VALID, **override}).status_code == 422


@pytest.mark.parametrize("height,weight,status", [(150,180,422), (200,35,422), (200,48,200), (150,157.5,200)])
def test_bmi_limits(client, height, weight, status):
    payload = {**VALID, "tinggi_cm": height, "berat_kg": weight}
    assert client.post("/predict", json=payload).status_code == status


def test_health(client):
    body = client.get("/health").json()
    assert body["status"] == "ok" and body["model_loaded"]


def test_parity_with_test_data(client):
    test = pd.read_parquet(TEST_PARQUET)
    # Baris dengan BMI yang dapat diwakili oleh batas formulir (BMI 12-70, berat 30–250 kg).
    weight = test["_BMI5"] * (HEIGHT_CM / 100) ** 2
    ok = test["_BMI5"].between(12, 70) & weight.between(30, 250)
    sample = test[ok].sample(1000, random_state=42)

    from config import prepare_features
    service = get_service()
    expected_margin = service.model.predict(prepare_features(sample), output_margin=True)

    maps = {"SEXVAR": inverse(SEX_MAP), "_SMOKER3": inverse(SMOKING_MAP), "_TOTINDA": inverse(PHYSICAL_ACTIVITY_MAP),
            "GENHLTH": inverse(GENERAL_HEALTH_MAP), "EDUCA": inverse(EDUCATION_MAP),
            "EMPLOY1": inverse(EMPLOYMENT_MAP), "INCOME3": inverse(INCOME_MAP)}
    diffs, mismatches = [], 0
    for (_, row), margin in zip(sample.iterrows(), expected_margin):
        payload = {
            "jenis_kelamin": maps["SEXVAR"][int(row["SEXVAR"])],
            "umur": REPRESENTATIVE_AGE[int(row["_AGEG5YR"])],
            "tinggi_cm": HEIGHT_CM,
            "berat_kg": float(row["_BMI5"]) * (HEIGHT_CM / 100) ** 2,
            "status_merokok": maps["_SMOKER3"][int(row["_SMOKER3"])],
            "aktivitas_fisik": maps["_TOTINDA"][int(row["_TOTINDA"])],
            "kesehatan_umum": maps["GENHLTH"][int(row["GENHLTH"])],
            "hari_kesehatan_fisik_tidak_baik": int(row["PHYSHLTH"]),
            "pendidikan": maps["EDUCA"][int(row["EDUCA"])],
            "pekerjaan": maps["EMPLOY1"][int(row["EMPLOY1"])],
            "pendapatan": maps["INCOME3"][int(row["INCOME3"])],
        }
        body = client.post("/predict", json=payload).json()
        score = body["shap_base_value"] + sum(c["contribution"] for c in body["shap_contributions"])
        diffs.append(abs(score - margin))
        expected_category = "di atas ambang" if 1 / (1 + np.exp(-margin)) >= service.threshold else "di bawah ambang"
        mismatches += body["category"] != expected_category

    print(f"Paritas n={len(sample)} | selisih maksimum={max(diffs):.10g} | kategori berbeda={mismatches}")
    assert sample["SEXVAR"].nunique() == 2
    assert sample["EMPLOY1"].nunique() == 8
    assert max(diffs) < 1e-4, max(diffs)
    assert mismatches == 0
