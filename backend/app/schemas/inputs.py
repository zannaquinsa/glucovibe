"""Skema masukan dan keluaran API (divalidasi otomatis oleh Pydantic)."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

SEX_LABELS = Literal["Laki-laki", "Perempuan"]
SMOKING_LABELS = Literal[
    "Merokok setiap hari",
    "Merokok kadang-kadang",
    "Mantan perokok",
    "Tidak pernah merokok",
]
PHYSICAL_ACTIVITY_LABELS = Literal["Ya", "Tidak"]
GENERAL_HEALTH_LABELS = Literal["Sangat baik sekali", "Sangat baik", "Baik", "Cukup", "Buruk"]
EDUCATION_LABELS = Literal[
    "Tidak sekolah/TK",
    "SD kelas 1-8",
    "SMP/SMA kelas 9-11",
    "SMA/SMK/GED",
    "Perguruan tinggi 1-3 thn",
    "Sarjana / kuliah >= 4 thn",
]
EMPLOYMENT_LABELS = Literal[
    "Bekerja (upah)",
    "Wiraswasta",
    "Menganggur >= 1 thn",
    "Menganggur < 1 thn",
    "Ibu rumah tangga",
    "Pelajar",
    "Pensiun",
    "Tidak dapat bekerja",
]
INCOME_LABELS = Literal[
    "<10k USD",
    "10k-<15k USD",
    "15k-<20k USD",
    "20k-<25k USD",
    "25k-<35k USD",
    "35k-<50k USD",
    "50k-<75k USD",
    "75k-<100k USD",
    "100k-<150k USD",
    "150k-<200k USD",
    ">=200k USD",
]
CATEGORY = Literal["di atas ambang", "di bawah ambang"]


class PredictRequest(BaseModel):
    """Sebelas isian formulir; tinggi dan berat diubah menjadi BMI di backend."""

    jenis_kelamin: SEX_LABELS
    umur: int = Field(ge=18, le=120)
    tinggi_cm: float = Field(ge=100, le=250)
    berat_kg: float = Field(ge=30, le=250)
    status_merokok: SMOKING_LABELS
    aktivitas_fisik: PHYSICAL_ACTIVITY_LABELS
    kesehatan_umum: GENERAL_HEALTH_LABELS
    hari_kesehatan_fisik_tidak_baik: int = Field(ge=0, le=30)
    pendidikan: EDUCATION_LABELS
    pekerjaan: EMPLOYMENT_LABELS
    pendapatan: INCOME_LABELS


class ShapContribution(BaseModel):
    feature: str
    label: str
    contribution: float


class PredictResponse(BaseModel):
    category: CATEGORY
    threshold: float
    shap_base_value: float
    shap_contributions: list[ShapContribution]
    disclaimer: str


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    explainer_loaded: bool
    threshold: float
    version: str
