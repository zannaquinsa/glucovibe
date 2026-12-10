"""Tahap 05 - Model awal: XGBoost tanpa dan dengan penanganan ketidakseimbangan kelas.

Masukan : data latih dan data uji (tahap 03)
Keluaran: results/model/xgboost_baseline.joblib, results/model/xgboost_weighted.joblib
          results/model/perbandingan_baseline.csv            (dua baris pertama Tabel 4.4)
          results/model/tabel_4_2_titik_operasi_setara.csv

Kedua model memakai hyperparameter bawaan XGBoost. Model kedua memakai
scale_pos_weight = jumlah kelas 0 / jumlah kelas 1 pada DATA LATIH saja.
Tabel 4.2 membandingkan keduanya pada jumlah prediksi positif yang sama untuk
menunjukkan bahwa pembobotan terutama menggeser ambang, bukan menambah daya pisah.
"""

from __future__ import annotations

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import (accuracy_score, average_precision_score, f1_score, precision_score,
                             recall_score, roc_auc_score)
from xgboost import XGBClassifier

from config import MODEL_DIR, RANDOM_STATE, ensure_dirs, load_split


def base_xgb(scale_pos_weight: float) -> XGBClassifier:
    return XGBClassifier(objective="binary:logistic", tree_method="hist", enable_categorical=True,
                         random_state=RANDOM_STATE, eval_metric="logloss",
                         scale_pos_weight=scale_pos_weight)


def metrics(y, prob, threshold):
    pred = (prob >= threshold).astype(int)
    return {"ambang": threshold, "n_prediksi_positif": int(pred.sum()),
            "accuracy": accuracy_score(y, pred), "precision": precision_score(y, pred, zero_division=0),
            "recall": recall_score(y, pred), "f1": f1_score(y, pred),
            "roc_auc": roc_auc_score(y, prob), "pr_auc": average_precision_score(y, prob)}


def main() -> None:
    ensure_dirs(MODEL_DIR)
    X_train, y_train, X_test, y_test = load_split()
    spw = float((y_train == 0).sum() / (y_train == 1).sum())
    print(f"scale_pos_weight = {spw:.4f}")

    models = {
        "XGBoost tanpa penanganan ketidakseimbangan": ("xgboost_baseline.joblib", base_xgb(1.0)),
        "XGBoost dengan scale_pos_weight": ("xgboost_weighted.joblib", base_xgb(spw)),
    }
    probs, rows = {}, []
    for name, (filename, model) in models.items():
        print("Melatih:", name, flush=True)
        model.fit(X_train, y_train)
        joblib.dump(model, MODEL_DIR / filename)
        probs[name] = model.predict_proba(X_test)[:, 1]
        rows.append({"model": name, **metrics(y_test, probs[name], 0.5)})
    comparison = pd.DataFrame(rows)
    comparison.to_csv(MODEL_DIR / "perbandingan_baseline.csv", index=False)

    # Tabel 4.2: model tanpa pembobotan diberi ambang yang menghasilkan jumlah prediksi
    # positif sama dengan model berbobot pada ambang 0,5.
    names = list(models)
    p_base, p_weighted = probs[names[0]], probs[names[1]]
    n_pos = int((p_weighted >= 0.5).sum())
    equal_threshold = float(np.sort(p_base)[::-1][n_pos - 1])
    equal = pd.DataFrame([
        {"konfigurasi": "Tanpa pembobotan", **metrics(y_test, p_base, 0.5)},
        {"konfigurasi": "Dengan pembobotan", **metrics(y_test, p_weighted, 0.5)},
        {"konfigurasi": "Tanpa pembobotan (ambang disetarakan)", **metrics(y_test, p_base, equal_threshold)},
    ])[["konfigurasi", "ambang", "n_prediksi_positif", "precision", "recall", "f1"]]
    equal.to_csv(MODEL_DIR / "tabel_4_2_titik_operasi_setara.csv", index=False)

    pd.set_option("display.width", 200)
    print(comparison.round(4).to_string(index=False))
    print()
    print(equal.round(4).to_string(index=False))


if __name__ == "__main__":
    main()
