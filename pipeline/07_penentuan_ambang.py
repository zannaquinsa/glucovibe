"""Tahap 07 - Penentuan ambang klasifikasi operasional dari prediksi out-of-fold.

Masukan : data latih, results/model/xgboost_tuned.joblib
Keluaran: results/model/ambang_operasional.json
          results/model/kurva_ambang_cv.csv
          results/model/gambar_4_9_metrik_vs_ambang_cv.png
          backend/model/xgboost_tuned.joblib + backend/model/ambang_operasional.json

Model dengan hyperparameter terbaik dilatih ulang pada setiap lipatan 5-fold CV
(lipatan yang sama dengan tahap tuning) untuk memprediksi data validasi. Gabungan
prediksi tersebut (out-of-fold) mencakup seluruh data latih tanpa pernah dipakai
untuk melatih model yang memprediksinya. Ambang tau dipilih sebagai nilai yang
memaksimalkan F1-score pada prediksi OOF. Data uji tidak dipakai sama sekali.
"""

from __future__ import annotations

import json
import shutil

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.base import clone
from sklearn.metrics import precision_recall_curve
from sklearn.model_selection import StratifiedKFold, cross_val_predict

import gaya_plot as gp
from config import (BACKEND_MODEL_DIR, CV_SPLITS, MODEL_DIR, RANDOM_STATE, THRESHOLD_JSON, TUNED_MODEL,
                    ensure_dirs, load_split)


def gambar_4_9(curve: pd.DataFrame, tau: float) -> None:
    """Gambar 4.9 - precision, recall, dan F1 terhadap ambang (prediksi OOF data latih).
    Dapat dibuat ulang dari kurva_ambang_cv.csv tanpa mengulang validasi silang."""
    gp.terapkan_rc()
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.plot(curve["ambang"], curve["precision"], color=gp.BIRU_MUDA, linewidth=1.8, label="Precision")
    ax.plot(curve["ambang"], curve["recall"], color=gp.ABU_BIRU, linewidth=1.8, label="Recall")
    ax.plot(curve["ambang"], curve["f1"], color=gp.NAVY, linewidth=2.6, label="F1")
    ax.axvline(tau, color=gp.MERAH, linestyle="--", linewidth=1.3, label=f"Ambang terpilih = {gp.dec(tau)}")
    ax.set_xlabel("Ambang")
    ax.set_ylabel("Nilai metrik")
    gp.sumbu_koma(ax, d=1)
    gp.rapikan_sumbu(ax)
    ax.legend(loc="best", fontsize=9)
    fig.tight_layout()
    gp.simpan(fig, MODEL_DIR / "gambar_4_9_metrik_vs_ambang_cv.png")


def main() -> None:
    ensure_dirs(MODEL_DIR, BACKEND_MODEL_DIR)
    X_train, y_train, _, _ = load_split()
    model = joblib.load(TUNED_MODEL)

    cv = StratifiedKFold(n_splits=CV_SPLITS, shuffle=True, random_state=RANDOM_STATE)
    print("Membuat prediksi out-of-fold ...", flush=True)
    oof = cross_val_predict(clone(model), X_train, y_train, cv=cv, method="predict_proba", n_jobs=1)[:, 1]

    precision, recall, thresholds = precision_recall_curve(y_train, oof)
    precision, recall = precision[:-1], recall[:-1]          # elemen terakhir tidak punya ambang
    f1 = 2 * precision * recall / np.clip(precision + recall, 1e-12, None)
    best = int(np.argmax(f1))
    tau = float(thresholds[best])

    curve = pd.DataFrame({"ambang": thresholds, "precision": precision, "recall": recall, "f1": f1})
    curve.to_csv(MODEL_DIR / "kurva_ambang_cv.csv", index=False)

    info = {
        "ambang_probabilitas": tau,
        "ambang_log_odds": float(np.log(tau / (1 - tau))),
        "aturan": "F1-score maksimum pada prediksi out-of-fold 5-fold CV data latih",
        "precision_oof": float(precision[best]),
        "recall_oof": float(recall[best]),
        "f1_oof": float(f1[best]),
    }
    THRESHOLD_JSON.write_text(json.dumps(info, indent=2))

    # Gunakan presisi pembacaan CSV yang sama saat merender ulang grafik arsip.
    gambar_4_9(pd.read_csv(MODEL_DIR / "kurva_ambang_cv.csv"), tau)

    # Model dan ambang yang dipakai website.
    shutil.copy2(TUNED_MODEL, BACKEND_MODEL_DIR / TUNED_MODEL.name)
    shutil.copy2(THRESHOLD_JSON, BACKEND_MODEL_DIR / THRESHOLD_JSON.name)

    print(json.dumps(info, indent=2))
    print("Model dan ambang disalin ke", BACKEND_MODEL_DIR)


if __name__ == "__main__":
    main()
