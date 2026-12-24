"""Tahap 10. Analisis pendukung Bab IV dan bootstrap berpasangan pada data uji."""
import json
from contextlib import redirect_stdout
import config as c
import pandas as pd
import numpy as np
import joblib
from scipy.stats import spearmanr
from sklearn.metrics import roc_auc_score, confusion_matrix


def main():
    raw = pd.read_parquet(c.CLEANED_PARQUET)
    final = pd.read_parquet(c.FINAL_PARQUET)
    print("Jumlah sel hilang", raw[c.PREDICTORS].isna().sum().sum())
    print("INCOME3 hilang berdasarkan pendidikan dan kelompok umur (%)")
    for domain in (raw, raw[raw[c.TARGET_RAW].isin([1, 3])]):
        for col in ["EDUCA", "_AGEG5YR"]:
            print(
                len(domain),
                col,
                (domain.INCOME3.isna().groupby(domain[col]).mean() * 100).round(3).to_dict(),
            )
    print("Pengulangan 10 fitur + label", final.duplicated(subset=c.PREDICTORS + [c.TARGET]).sum())
    print("BMI >70", int((final._BMI5 > 70).sum()))
    print("Spearman PHYSHLTH GENHLTH", final.PHYSHLTH.corr(final.GENHLTH, method="spearman"))
    print("Tabel 4.1")
    for col in c.CATEGORY_LABELS:
        summary = final.groupby(col)[c.TARGET].agg(["size", "sum", "mean"])
        summary["persen"] = (summary["mean"] * 100).round(2)
        print(summary[["size", "sum", "persen"]])
    train, ytr, test, yt = c.load_split()
    print(
        "Baris uji dengan kombinasi prediktor yang muncul di data latih",
        len(test.merge(train.drop_duplicates(), on=c.PREDICTORS, how="inner")),
    )
    y = yt.to_numpy()
    alpha = (ytr == 0).sum() / (ytr == 1).sum()
    print("Bobot kelas", alpha, "ln", np.log(alpha))
    base, weighted, tuned = [
        joblib.load(c.MODEL_DIR / f"xgboost_{name}.joblib") for name in ["baseline", "weighted", "tuned"]
    ]
    vb, vw, vt = [m.predict_proba(test)[:, 1] for m in [base, weighted, tuned]]
    npos = int((vw >= 0.5).sum())
    eq = float(np.sort(vb)[::-1][npos - 1])
    tau = json.loads(c.THRESHOLD_JSON.read_text())["ambang_probabilitas"]
    for v, t in [(vb, eq), (vb, round(eq, 4)), (vt, tau), (vt, round(tau, 4))]:
        print("Ambang", t, "TN FP FN TP", confusion_matrix(y, v >= t).ravel(), "n+", int((v >= t).sum()))
    print("Label berbeda pada jumlah positif sama", int(((vb >= eq) != (vw >= 0.5)).sum()))
    lb, lw = [m.predict(test, output_margin=True) for m in [base, weighted]]
    print("Median selisih log-odds", np.median(lw - lb))
    print("Spearman antarskor", spearmanr(lb, lw).statistic)
    # Probabilitas dihitung dari margin (setara predict_proba); AUC tidak berubah oleh transformasi monoton.
    pb, pw = 1 / (1 + np.exp(-lb)), 1 / (1 + np.exp(-lw))
    rng = np.random.default_rng(c.RANDOM_STATE)
    diffs = []
    for _ in range(1000):
        idx = rng.integers(0, len(y), len(y))
        diffs.append(roc_auc_score(y[idx], pw[idx]) - roc_auc_score(y[idx], pb[idx]))
    print("IK persentil 95% untuk AUC berbobot dikurangi tanpa bobot", np.percentile(diffs, [2.5, 97.5]))


if __name__ == "__main__":
    dest = c.RESULTS_DIR / "10_tambahan"
    c.ensure_dirs(dest)
    output = dest / "analisis_bab_4.txt"
    with output.open("w", encoding="utf-8") as stream, redirect_stdout(stream):
        main()
    print(output.read_text(encoding="utf-8").splitlines()[-1])
