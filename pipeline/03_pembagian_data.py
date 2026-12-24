"""Tahap 03 - Pembagian data latih dan data uji (80:20, stratified).

Masukan : data/processed/02_dataset_final.parquet
Keluaran: data/processed/03_data_latih.parquet, data/processed/03_data_uji.parquet
          results/02_dataset/pembagian_data.csv
          results/02_dataset/tabel_4_3_distribusi_kelas_per_fold_cv.csv

Hanya 10 prediktor dan target yang disimpan; kolom year dan DIABETE4 tidak ikut
sehingga tidak dapat masuk ke model. Data uji digunakan untuk evaluasi model awal dan akhir, tanpa pemilihan hiperparameter.
"""

from __future__ import annotations

import pandas as pd
from sklearn.model_selection import StratifiedKFold, train_test_split

from config import (CV_SPLITS, DATASET_DIR, FINAL_PARQUET, PREDICTORS, RANDOM_STATE, TARGET,
                    TEST_PARQUET, TEST_SIZE, TRAIN_PARQUET, ensure_dirs)


def main() -> None:
    ensure_dirs(DATASET_DIR)
    df = pd.read_parquet(FINAL_PARQUET)

    X_train, X_test, y_train, y_test = train_test_split(
        df[PREDICTORS], df[TARGET],
        test_size=TEST_SIZE, random_state=RANDOM_STATE, stratify=df[TARGET],
    )
    train = pd.concat([X_train, y_train], axis=1).reset_index(drop=True)
    test = pd.concat([X_test, y_test], axis=1).reset_index(drop=True)
    train.to_parquet(TRAIN_PARQUET, index=False)
    test.to_parquet(TEST_PARQUET, index=False)

    summary = pd.DataFrame([
        {"bagian": name, "n": len(d), "diabetes": int(d[TARGET].sum()),
         "tidak_diabetes": int((d[TARGET] == 0).sum()), "persen_diabetes": round(d[TARGET].mean() * 100, 2)}
        for name, d in (("Data latih", train), ("Data uji", test))
    ])
    summary.to_csv(DATASET_DIR / "pembagian_data.csv", index=False)

    # Distribusi kelas pada setiap lipatan 5-fold CV yang dipakai saat tuning dan penentuan ambang.
    cv = StratifiedKFold(n_splits=CV_SPLITS, shuffle=True, random_state=RANDOM_STATE)
    y = train[TARGET].to_numpy()
    rows = []
    for fold, (tr_idx, va_idx) in enumerate(cv.split(train[PREDICTORS], y), start=1):
        rows.append({
            "fold": fold,
            "latih_n": len(tr_idx), "latih_0": int((y[tr_idx] == 0).sum()), "latih_1": int(y[tr_idx].sum()),
            "validasi_n": len(va_idx), "validasi_0": int((y[va_idx] == 0).sum()), "validasi_1": int(y[va_idx].sum()),
            "validasi_persen_1": round(y[va_idx].mean() * 100, 2),
        })
    pd.DataFrame(rows).to_csv(DATASET_DIR / "tabel_4_3_distribusi_kelas_per_fold_cv.csv", index=False)

    neg, pos = int((y == 0).sum()), int(y.sum())
    print(summary.to_string(index=False))
    print(f"scale_pos_weight (dihitung dari data latih) = {neg} / {pos} = {neg / pos:.4f}")


if __name__ == "__main__":
    main()
