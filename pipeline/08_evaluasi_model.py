"""Tahap 08 - Evaluasi akhir pada data uji (satu kali, setelah model dan ambang ditetapkan).

Masukan : data uji, tiga model (baseline, weighted, tuned), ambang dari tahap 07
Keluaran (results/08_evaluasi/):
    tabel_4_4_perbandingan_kinerja_model.csv
    tabel_4_5_tradeoff_ambang_data_uji.csv
    metrik_model_final.json
    gambar_4_6_confusion_matrix.png
    gambar_4_7_kurva_roc.png
    gambar_4_8_kurva_pr.png
"""

from __future__ import annotations

import json

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
from sklearn.metrics import (accuracy_score, average_precision_score, confusion_matrix, f1_score,
                             precision_recall_curve, precision_score, recall_score, roc_auc_score, roc_curve)

import gaya_plot as gp
from config import EVAL_DIR, MODEL_DIR, THRESHOLD_JSON, TUNED_MODEL, ensure_dirs, load_split

gp.terapkan_rc()


def evaluate(y, prob, threshold) -> dict:
    pred = (prob >= threshold).astype(int)
    tn, fp, fn, tp = confusion_matrix(y, pred).ravel()
    return {"ambang": threshold, "accuracy": accuracy_score(y, pred),
            "precision": precision_score(y, pred, zero_division=0), "recall": recall_score(y, pred),
            "f1": f1_score(y, pred), "specificity": tn / (tn + fp),
            "roc_auc": roc_auc_score(y, prob), "pr_auc": average_precision_score(y, prob),
            "tn": int(tn), "fp": int(fp), "fn": int(fn), "tp": int(tp)}


def fmt_id(n: int) -> str:
    return f"{n:,}".replace(",", ".")


def style_axes(ax) -> None:
    """Gaya seragam: tanpa judul, sumbu berkoma desimal, grid tipis."""
    gp.sumbu_koma(ax, d=1)
    gp.rapikan_sumbu(ax)


# Palet biru profesional (gaya_plot): konfigurasi final paling gelap dan tebal.
WARNA_BASELINE = gp.ABU_BIRU
WARNA_WEIGHTED = gp.BIRU_MUDA
WARNA_TUNED = gp.NAVY
WARNA_ACUAN = gp.ABU
WARNA_TITIK = gp.MERAH
dec = gp.dec


def main() -> None:
    ensure_dirs(EVAL_DIR)
    _, _, X_test, y_test = load_split()
    y = y_test.to_numpy()
    tau = json.loads(THRESHOLD_JSON.read_text())["ambang_probabilitas"]

    models = [
        ("XGBoost tanpa penanganan ketidakseimbangan", "Baseline (tanpa pembobotan)", MODEL_DIR / "xgboost_baseline.joblib", WARNA_BASELINE),
        ("XGBoost dengan scale_pos_weight", "scale_pos_weight", MODEL_DIR / "xgboost_weighted.joblib", WARNA_WEIGHTED),
        ("XGBoost hasil tuning", "XGBoost hasil tuning", TUNED_MODEL, WARNA_TUNED),
    ]
    prob = {name: joblib.load(path).predict_proba(X_test)[:, 1] for name, _, path, _ in models}
    tuned = prob["XGBoost hasil tuning"]

    # Tabel 4.4
    rows = [{"model": name, **evaluate(y, prob[name], 0.5)} for name, *_ in models]
    rows.append({"model": "XGBoost hasil tuning", **evaluate(y, tuned, tau)})
    table = pd.DataFrame(rows)
    table.to_csv(EVAL_DIR / "tabel_4_4_perbandingan_kinerja_model.csv", index=False)

    # Tabel 4.5
    tradeoff = pd.DataFrame([evaluate(y, tuned, t) for t in (0.3, 0.4, 0.5, 0.6, tau, 0.7, 0.8)])
    tradeoff.to_csv(EVAL_DIR / "tabel_4_5_tradeoff_ambang_data_uji.csv", index=False)

    final = evaluate(y, tuned, tau)
    (EVAL_DIR / "metrik_model_final.json").write_text(json.dumps(final, indent=2))

    # Gambar 4.6 - confusion matrix tiga konfigurasi
    panels = [("Baseline (tanpa pembobotan)\nambang 0,5", prob[models[0][0]], 0.5),
              ("scale_pos_weight\nambang 0,5", prob[models[1][0]], 0.5),
              (f"XGBoost hasil tuning\nambang {dec(tau)}", tuned, tau)]
    fig, axes = plt.subplots(1, 3, figsize=(12, 4.6))
    for ax, (title, p, t) in zip(axes, panels):
        cm = confusion_matrix(y, (p >= t).astype(int))
        annot = np.array([[f"TN\n{fmt_id(cm[0, 0])}", f"FP\n{fmt_id(cm[0, 1])}"],
                          [f"FN\n{fmt_id(cm[1, 0])}", f"TP\n{fmt_id(cm[1, 1])}"]])
        sns.heatmap(cm, annot=annot, fmt="", cmap="Blues", cbar=False, ax=ax, annot_kws={"fontsize": 15},
                    xticklabels=["Prediksi 0", "Prediksi 1"], yticklabels=["Aktual 0", "Aktual 1"],
                    linewidths=1.5, linecolor="white")
        ax.set_title(title, fontsize=12)  # label panel, bukan judul gambar
        ax.set_xlabel("Prediksi", fontsize=11)
        ax.set_ylabel("Aktual", fontsize=11)
        ax.tick_params(labelsize=11, length=0)
    fig.tight_layout()
    fig.savefig(EVAL_DIR / "gambar_4_6_confusion_matrix.png", dpi=300)
    plt.close(fig)

    # Gambar 4.7 - kurva ROC
    fig, ax = plt.subplots(figsize=(9, 6.5))
    for name, label, _, color in models:
        fpr, tpr, _ = roc_curve(y, prob[name])
        ax.plot(fpr, tpr, color=color, linewidth=2.6 if color == WARNA_TUNED else 1.8,
                label=f"{label} (ROC-AUC = {dec(roc_auc_score(y, prob[name]))})")
    ax.plot([0, 1], [0, 1], linestyle="--", color=WARNA_ACUAN, linewidth=1.2, label="Referensi acak")
    fpr, tpr, thr = roc_curve(y, tuned)
    i = int(np.argmin(np.abs(thr - tau)))
    ax.scatter([fpr[i]], [tpr[i]], s=60, color=WARNA_TITIK, edgecolor="white", linewidth=1, zorder=5)
    ax.annotate(f"Ambang {dec(tau)}\n(TPR = {dec(tpr[i], 3)}; FPR = {dec(fpr[i], 3)})", xy=(fpr[i], tpr[i]),
                xytext=(fpr[i] + 0.10, tpr[i] - 0.12), fontsize=10,
                arrowprops={"arrowstyle": "->", "color": "#333333", "linewidth": 0.8})
    ax.set(xlabel="False Positive Rate", ylabel="True Positive Rate", xlim=(-0.01, 1.01), ylim=(-0.01, 1.01))
    style_axes(ax)
    ax.legend(loc="lower right", fontsize=10, frameon=False)
    fig.tight_layout()
    fig.savefig(EVAL_DIR / "gambar_4_7_kurva_roc.png", dpi=300)
    plt.close(fig)

    # Gambar 4.8 - kurva precision-recall
    fig, ax = plt.subplots(figsize=(9, 6.5))
    for name, label, _, color in models:
        pr, rc, _ = precision_recall_curve(y, prob[name])
        ax.plot(rc, pr, color=color, linewidth=2.6 if color == WARNA_TUNED else 1.8,
                label=f"{label} (PR-AUC = {dec(average_precision_score(y, prob[name]))})")
    ax.axhline(y.mean(), linestyle="--", color=WARNA_ACUAN, linewidth=1.2,
               label=f"Proporsi kelas positif = {dec(y.mean())}")
    pr, rc, thr = precision_recall_curve(y, tuned)
    i = int(np.argmin(np.abs(thr - tau)))
    ax.scatter([rc[i]], [pr[i]], s=60, color=WARNA_TITIK, edgecolor="white", linewidth=1, zorder=5)
    ax.annotate(f"Ambang {dec(tau)}\n(recall = {dec(rc[i], 3)}; precision = {dec(pr[i], 3)})", xy=(rc[i], pr[i]),
                xytext=(rc[i] - 0.32, pr[i] + 0.22), fontsize=10,
                arrowprops={"arrowstyle": "->", "color": "#333333", "linewidth": 0.8})
    ax.set(xlabel="Recall", ylabel="Precision", xlim=(-0.01, 1.01), ylim=(0, 1.02))
    style_axes(ax)
    ax.legend(loc="upper right", fontsize=10, frameon=False)
    fig.tight_layout()
    fig.savefig(EVAL_DIR / "gambar_4_8_kurva_pr.png", dpi=300)
    plt.close(fig)

    pd.set_option("display.width", 220)
    cols = ["model", "ambang", "accuracy", "precision", "recall", "f1", "roc_auc", "pr_auc"]
    print("Tabel 4.4\n", table[cols].round(4).to_string(index=False))
    print("\nTabel 4.5\n", tradeoff[["ambang", "accuracy", "precision", "recall", "f1", "specificity", "fn", "fp"]]
          .round(4).to_string(index=False))


if __name__ == "__main__":
    main()
