"""Konfigurasi bersama seluruh tahap pipeline.

Semua skrip di folder ini mengimpor modul ini sehingga lokasi berkas, daftar
variabel, label kategori, dan cara menyiapkan fitur hanya didefinisikan sekali.
"""

from __future__ import annotations

import ctypes
import os
import sys
from pathlib import Path

import pandas as pd

# XGBoost di macOS (Homebrew) membutuhkan libomp. Di Windows/Linux baris ini dilewati.
if sys.platform == "darwin":
    for _lib in ("/opt/homebrew/opt/libomp/lib/libomp.dylib", "/usr/local/opt/libomp/lib/libomp.dylib"):
        try:
            ctypes.CDLL(_lib)
            break
        except OSError:
            pass

# ---------------------------------------------------------------------------
# Lokasi folder
# ---------------------------------------------------------------------------
ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = Path(os.getenv("BRFSS_RAW_DIR", ROOT / "data" / "raw"))
PROCESSED_DIR = ROOT / "data" / "processed"
RESULTS_DIR = ROOT / "results"
CLEANING_DIR = RESULTS_DIR / "01_pembersihan"
DATASET_DIR = RESULTS_DIR / "02_dataset"
EDA_DIR = RESULTS_DIR / "04_eda"
MODEL_DIR = RESULTS_DIR / "model"
EVAL_DIR = RESULTS_DIR / "08_evaluasi"
SHAP_DIR = RESULTS_DIR / "09_shap"
BACKEND_MODEL_DIR = ROOT / "backend" / "model"

CLEANED_PARQUET = PROCESSED_DIR / "01_brfss_2021_2024_bersih.parquet"
FINAL_PARQUET = PROCESSED_DIR / "02_dataset_final.parquet"
TRAIN_PARQUET = PROCESSED_DIR / "03_data_latih.parquet"
TEST_PARQUET = PROCESSED_DIR / "03_data_uji.parquet"

BEST_PARAMS_JSON = MODEL_DIR / "parameter_terbaik.json"
TUNED_MODEL = MODEL_DIR / "xgboost_tuned.joblib"
THRESHOLD_JSON = MODEL_DIR / "ambang_operasional.json"

YEARS = (2021, 2022, 2023, 2024)

# ---------------------------------------------------------------------------
# Variabel penelitian
# ---------------------------------------------------------------------------
TARGET_RAW = "DIABETE4"
TARGET = "diabetes_binary"
PREDICTORS = [
    "SEXVAR", "_AGEG5YR", "_BMI5", "_SMOKER3", "_TOTINDA",
    "GENHLTH", "PHYSHLTH", "EDUCA", "EMPLOY1", "INCOME3",
]
NOMINAL = ["SEXVAR", "EMPLOY1"]          # kategori tanpa urutan -> tipe category
NUMERIC_OR_ORDINAL = [c for c in PREDICTORS if c not in NOMINAL]

RANDOM_STATE = 42
TEST_SIZE = 0.20
CV_SPLITS = 5

FEATURE_NAME_ID = {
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

CLASS_LABELS = {0: "Tidak diabetes", 1: "Diabetes"}
CATEGORY_LABELS = {
    "SEXVAR": {1: "Laki-laki", 2: "Perempuan"},
    "_AGEG5YR": {1: "18-24", 2: "25-29", 3: "30-34", 4: "35-39", 5: "40-44",
                 6: "45-49", 7: "50-54", 8: "55-59", 9: "60-64", 10: "65-69",
                 11: "70-74", 12: "75-79", 13: "≥80"},
    "_SMOKER3": {1: "Merokok setiap hari", 2: "Merokok kadang-kadang",
                 3: "Mantan perokok", 4: "Tidak pernah merokok"},
    "_TOTINDA": {1: "Ya", 2: "Tidak"},
    "GENHLTH": {1: "Sangat baik sekali", 2: "Sangat baik", 3: "Baik", 4: "Cukup", 5: "Buruk"},
    "EDUCA": {1: "Tidak sekolah/TK", 2: "SD kelas 1-8", 3: "SMP/SMA kelas 9-11",
              4: "SMA/SMK/GED", 5: "Kuliah 1-3 thn", 6: "Sarjana"},
    "EMPLOY1": {1: "Bekerja (upah)", 2: "Wiraswasta", 3: "Menganggur >=1 thn",
                4: "Menganggur <1 thn", 5: "Ibu rumah tangga", 6: "Pelajar",
                7: "Pensiun", 8: "Tidak dapat bekerja"},
    "INCOME3": {1: "<10k USD", 2: "10k-<15k", 3: "15k-<20k", 4: "20k-<25k",
                5: "25k-<35k", 6: "35k-<50k", 7: "50k-<75k", 8: "75k-<100k",
                9: "100k-<150k", 10: "150k-<200k", 11: "≥200k USD"},
}


def prepare_features(df: pd.DataFrame) -> pd.DataFrame:
    """Ubah 10 prediktor ke tipe data yang dipakai model.

    SEXVAR dan EMPLOY1 bersifat nominal sehingga dijadikan tipe category dengan
    level teks "1", "2", ... (ditangani langsung oleh XGBoost dengan
    enable_categorical=True). Prediktor lain bersifat numerik/ordinal.
    Backend website memakai aturan yang sama (backend/app/services/feature_mapping.py).
    """
    X = df[PREDICTORS].copy()
    for col in NOMINAL:
        X[col] = X[col].astype("int64").astype(str).astype("category")
    for col in NUMERIC_OR_ORDINAL:
        X[col] = X[col].astype("float64")
    return X


def load_split() -> tuple[pd.DataFrame, pd.Series, pd.DataFrame, pd.Series]:
    """Baca data latih dan data uji hasil tahap 03 dalam bentuk siap pakai."""
    train = pd.read_parquet(TRAIN_PARQUET)
    test = pd.read_parquet(TEST_PARQUET)
    return prepare_features(train), train[TARGET], prepare_features(test), test[TARGET]


def ensure_dirs(*dirs: Path) -> None:
    for d in dirs:
        d.mkdir(parents=True, exist_ok=True)
