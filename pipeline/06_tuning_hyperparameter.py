"""Tahap 06 - Hyperparameter tuning XGBoost dengan RandomizedSearchCV.

Masukan : data latih (tahap 03)
Keluaran: results/model/parameter_terbaik.json
          results/model/hasil_randomized_search.csv
          results/model/ruang_pencarian.csv            (Tabel ruang pencarian hyperparameter)
          results/model/xgboost_tuned.joblib           (model final, dilatih ulang pada seluruh data latih)

Pengaturan:
- 25 kombinasi acak dari ruang pencarian di bawah (Bergstra & Bengio, 2012).
- Stratified 5-fold CV pada data latih; metrik pemilihan = average precision (PR-AUC),
  karena kelas positif hanya sekitar 14%.
- scale_pos_weight tetap = rasio kelas data latih.
Data uji tidak disentuh pada tahap ini.
"""

from __future__ import annotations

import json

import joblib
import pandas as pd
from sklearn.model_selection import RandomizedSearchCV, StratifiedKFold
from xgboost import XGBClassifier

from config import BEST_PARAMS_JSON, CV_SPLITS, MODEL_DIR, RANDOM_STATE, TUNED_MODEL, ensure_dirs, load_split

SEARCH_SPACE = {
    "max_depth": [3, 4, 5, 6, 8],
    "learning_rate": [0.01, 0.03, 0.05, 0.1, 0.2],
    "n_estimators": [100, 200, 300, 500],
    "subsample": [0.6, 0.7, 0.8, 1.0],
    "colsample_bytree": [0.6, 0.7, 0.8, 1.0],
}
N_ITER = 25


def main() -> None:
    ensure_dirs(MODEL_DIR)
    X_train, y_train, _, _ = load_split()
    spw = float((y_train == 0).sum() / (y_train == 1).sum())

    pd.DataFrame([{"hyperparameter": k, "nilai_kandidat": ", ".join(map(str, v))}
                  for k, v in SEARCH_SPACE.items()]).to_csv(MODEL_DIR / "ruang_pencarian.csv", index=False)

    estimator = XGBClassifier(objective="binary:logistic", tree_method="hist", enable_categorical=True,
                              n_jobs=-1, random_state=RANDOM_STATE, eval_metric="logloss",
                              scale_pos_weight=spw)
    search = RandomizedSearchCV(
        estimator=estimator,
        param_distributions=SEARCH_SPACE,
        n_iter=N_ITER,
        scoring="average_precision",
        cv=StratifiedKFold(n_splits=CV_SPLITS, shuffle=True, random_state=RANDOM_STATE),
        refit=True,
        random_state=RANDOM_STATE,
        n_jobs=1,
        verbose=1,
    )
    print(f"RandomizedSearchCV: {N_ITER} kandidat x {CV_SPLITS} fold ...", flush=True)
    search.fit(X_train, y_train)

    BEST_PARAMS_JSON.write_text(json.dumps(search.best_params_, indent=2, sort_keys=True))
    results = pd.DataFrame(search.cv_results_).sort_values("rank_test_score")
    cols = ["rank_test_score", "mean_test_score", "std_test_score"] + [f"param_{k}" for k in SEARCH_SPACE]
    results[cols].to_csv(MODEL_DIR / "hasil_randomized_search.csv", index=False)
    joblib.dump(search.best_estimator_, TUNED_MODEL)

    print("PR-AUC CV terbaik:", round(search.best_score_, 4))
    print("Parameter terbaik:", search.best_params_)
    print("Model final tersimpan:", TUNED_MODEL)


if __name__ == "__main__":
    main()
