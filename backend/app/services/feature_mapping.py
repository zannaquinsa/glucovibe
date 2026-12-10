"""Mengubah isian formulir menjadi satu baris 10 fitur dengan aturan yang sama seperti pipeline.

Aturan harus identik dengan pipeline/config.py (prepare_features):
- SEXVAR dan EMPLOY1 -> tipe category dengan level teks tetap "1".."n"
- prediktor lain -> float64
"""

from __future__ import annotations

import pandas as pd

from app.schemas.inputs import PredictRequest

FEATURE_ORDER = [
    "SEXVAR", "_AGEG5YR", "_BMI5", "_SMOKER3", "_TOTINDA",
    "GENHLTH", "PHYSHLTH", "EDUCA", "EMPLOY1", "INCOME3",
]
FEATURE_LABELS = {
    "SEXVAR": "Jenis kelamin",
    "_AGEG5YR": "Kelompok usia",
    "_BMI5": "BMI",
    "_SMOKER3": "Status merokok",
    "_TOTINDA": "Aktivitas fisik",
    "GENHLTH": "Kesehatan umum",
    "PHYSHLTH": "Hari kesehatan fisik buruk",
    "EDUCA": "Pendidikan",
    "EMPLOY1": "Status pekerjaan",
    "INCOME3": "Pendapatan",
}

# Level kategori harus sama dengan saat pelatihan, bukan hanya level yang muncul di satu baris.
SEX_CATEGORIES = ["1", "2"]
EMPLOYMENT_CATEGORIES = ["1", "2", "3", "4", "5", "6", "7", "8"]

SEX_MAP = {"Laki-laki": 1, "Perempuan": 2}
SMOKING_MAP = {"Merokok setiap hari": 1, "Merokok kadang-kadang": 2, "Mantan perokok": 3,
               "Tidak pernah merokok": 4}
PHYSICAL_ACTIVITY_MAP = {"Ya": 1, "Tidak": 2}
GENERAL_HEALTH_MAP = {"Sangat baik sekali": 1, "Sangat baik": 2, "Baik": 3, "Cukup": 4, "Buruk": 5}
EDUCATION_MAP = {"Tidak sekolah/TK": 1, "SD kelas 1-8": 2, "SMP/SMA kelas 9-11": 3, "SMA/SMK/GED": 4,
                 "Perguruan tinggi 1-3 thn": 5, "Sarjana / kuliah >= 4 thn": 6}
EMPLOYMENT_MAP = {"Bekerja (upah)": 1, "Wiraswasta": 2, "Menganggur >= 1 thn": 3, "Menganggur < 1 thn": 4,
                  "Ibu rumah tangga": 5, "Pelajar": 6, "Pensiun": 7, "Tidak dapat bekerja": 8}
INCOME_MAP = {"<10k USD": 1, "10k-<15k USD": 2, "15k-<20k USD": 3, "20k-<25k USD": 4, "25k-<35k USD": 5,
              "35k-<50k USD": 6, "50k-<75k USD": 7, "75k-<100k USD": 8, "100k-<150k USD": 9,
              "150k-<200k USD": 10, ">=200k USD": 11}

BMI_MIN, BMI_MAX = 12.0, 70.0


def age_to_five_year_group(age: int) -> int:
    """Umur (tahun) -> kode _AGEG5YR BRFSS: 1 = 18-24, 2 = 25-29, ..., 13 = 80+."""
    if age < 18:
        raise ValueError("Responden harus berusia minimal 18 tahun")
    if age <= 24:
        return 1
    return min(13, (age - 25) // 5 + 2)


def compute_bmi(height_cm: float, weight_kg: float) -> float:
    return weight_kg / ((height_cm / 100.0) ** 2)


def build_feature_frame(request: PredictRequest) -> pd.DataFrame:
    bmi = compute_bmi(request.tinggi_cm, request.berat_kg)
    if not BMI_MIN <= bmi <= BMI_MAX:
        raise ValueError("BMI harus berada pada rentang 12 sampai 70")

    row = {
        "SEXVAR": str(SEX_MAP[request.jenis_kelamin]),
        "_AGEG5YR": float(age_to_five_year_group(request.umur)),
        "_BMI5": float(bmi),
        "_SMOKER3": float(SMOKING_MAP[request.status_merokok]),
        "_TOTINDA": float(PHYSICAL_ACTIVITY_MAP[request.aktivitas_fisik]),
        "GENHLTH": float(GENERAL_HEALTH_MAP[request.kesehatan_umum]),
        "PHYSHLTH": float(request.hari_kesehatan_fisik_tidak_baik),
        "EDUCA": float(EDUCATION_MAP[request.pendidikan]),
        "EMPLOY1": str(EMPLOYMENT_MAP[request.pekerjaan]),
        "INCOME3": float(INCOME_MAP[request.pendapatan]),
    }
    frame = pd.DataFrame([row], columns=FEATURE_ORDER)
    frame["SEXVAR"] = pd.Categorical(frame["SEXVAR"], categories=SEX_CATEGORIES)
    frame["EMPLOY1"] = pd.Categorical(frame["EMPLOY1"], categories=EMPLOYMENT_CATEGORIES)
    return frame
