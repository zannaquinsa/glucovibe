"""Tahap 11 - Analisis pendukung pasca-audit (tidak mengubah model, ambang, atau keluaran tahap 01-10).

Keluaran: results/10_tambahan/tahap_11_pendukung.json
1. Interval kepercayaan 95% bootstrap persentil (1.000 resampel observasi uji, seed 42) untuk ROC-AUC,
   PR-AUC (average precision), dan F1 model akhir pada ambang operasional.
2. Rata-rata skor sigmoid model akhir pada data uji dibandingkan proporsi kelas positif (bukti belum terkalibrasi).
3. Rentang kontinu ambang di sekitar tau* dengan F1 out-of-fold dalam 0,001 dari nilai maksimum.
4. Rata-rata nilai SHAP status merokok per kategori pada sampel SHAP tahap 09.
"""
from __future__ import annotations

import json

import joblib
import numpy as np
import pandas as pd
import shap
from sklearn.metrics import average_precision_score, f1_score, roc_auc_score
from sklearn.model_selection import train_test_split

import config as c


def main() -> None:
    _, _, X_test, y_test = c.load_split()
    y = y_test.to_numpy()
    model = joblib.load(c.TUNED_MODEL)
    tau = json.loads(c.THRESHOLD_JSON.read_text())["ambang_probabilitas"]
    p = model.predict_proba(X_test)[:, 1]

    rng = np.random.default_rng(c.RANDOM_STATE)
    boot = {"roc_auc": [], "pr_auc": [], "f1": []}
    for _ in range(1000):
        idx = rng.integers(0, len(y), len(y))
        boot["roc_auc"].append(roc_auc_score(y[idx], p[idx]))
        boot["pr_auc"].append(average_precision_score(y[idx], p[idx]))
        boot["f1"].append(f1_score(y[idx], (p[idx] >= tau).astype(int)))
    point = {"roc_auc": roc_auc_score(y, p), "pr_auc": average_precision_score(y, p),
             "f1": f1_score(y, (p >= tau).astype(int))}
    ci = {k: {"nilai": float(point[k]), "ik95": [float(v) for v in np.percentile(boot[k], [2.5, 97.5])]} for k in boot}

    curve = pd.read_csv(c.MODEL_DIR / "kurva_ambang_cv.csv")
    best = curve["f1"].max()
    ok = (curve["f1"] >= best - 0.001).to_numpy()
    i = int(curve["f1"].to_numpy().argmax()); a = b = i
    while a > 0 and ok[a - 1]:
        a -= 1
    while b < len(ok) - 1 and ok[b + 1]:
        b += 1
    lo, hi = float(curve["ambang"].iloc[a]), float(curve["ambang"].iloc[b])  # rentang kontinu di sekitar tau*

    X, _, ys, _ = train_test_split(X_test, y_test, train_size=10_000, stratify=y_test, random_state=c.RANDOM_STATE)
    sv = shap.TreeExplainer(model)(X).values
    j = list(X.columns).index("_SMOKER3")
    smoke = pd.Series(sv[:, j]).groupby(X["_SMOKER3"].to_numpy()).agg(["size", "mean", lambda s: float((s > 0).mean())])
    smoke.columns = ["n", "rata_rata_shap", "proporsi_positif"]

    out = {
        "interval_kepercayaan_bootstrap": ci,
        "skor_sigmoid": {"rata_rata_uji": float(p.mean()), "proporsi_positif_uji": float(y.mean())},
        "kestabilan_ambang_oof": {"f1_maks": float(best), "ambang_min": lo, "ambang_maks": hi,
                                  "keterangan": "rentang kontinu ambang di sekitar tau* dengan F1 OOF >= maks - 0,001"},
        "shap_status_merokok": {str(int(k)): {kk: float(vv) for kk, vv in row.items()} for k, row in smoke.iterrows()},
    }
    dest = c.RESULTS_DIR / "10_tambahan"
    c.ensure_dirs(dest)
    (dest / "tahap_11_pendukung.json").write_text(json.dumps(out, indent=2))
    print(json.dumps(out, indent=2))


if __name__ == "__main__":
    main()
