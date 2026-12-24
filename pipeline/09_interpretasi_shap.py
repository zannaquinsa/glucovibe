"""Tahap 09 - Interpretasi model dengan SHAP (TreeExplainer).

Masukan : data uji, model final, ambang operasional
Keluaran (results/09_shap/):
    tabel_4_6_peringkat_mean_abs_shap.csv
    gambar_4_10_shap_bar.png                     (rata-rata |SHAP| per variabel)
    gambar_4_11_shap_beeswarm.png
    gambar_4_12_dependence_bmi.png, gambar_4_13_dependence_kelompok_usia.png,
    gambar_4_14_dependence_kesehatan_umum.png   (tiga variabel teratas)
    gambar_4_15_waterfall_true_positive.png
    gambar_4_16_waterfall_false_negative.png
    waterfall_true_negative.png, info_sampel_shap.json

SHAP dihitung pada 10.000 observasi data uji yang diambil secara stratified
(random_state 42). Nilai SHAP berada pada skala log-odds.
"""

from __future__ import annotations

import json
import re

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import shap
from shap.plots._style import style_context
from sklearn.model_selection import train_test_split

import gaya_plot as gp
from config import (CATEGORY_LABELS, FEATURE_NAME_ID, PREDICTORS, RANDOM_STATE, SHAP_DIR, THRESHOLD_JSON,
                    TUNED_MODEL, ensure_dirs, load_split)

gp.terapkan_rc()
SAMPLE_SIZE = 10_000
DEPENDENCE_FONT = 13   # satu ukuran untuk semua tulisan di dependence plot (±8,5 pt di naskah)


def strip_plus_signs(fig) -> None:
    for ax in fig.axes:
        for text in ax.texts:
            text.set_text(text.get_text().replace("+", ""))


def dependence_plot(shap_values, X, feature, label, filename) -> None:
    names = [FEATURE_NAME_ID[c] for c in X.columns]
    # Tetapkan ulang urutan penggambaran titik untuk setiap grafik.
    np.random.seed(RANDOM_STATE)
    shap.dependence_plot(list(X.columns).index(feature), shap_values.values, X, feature_names=names, show=False,
                         cmap=gp.CMAP_NILAI)
    fig = plt.gcf()
    main_ax = fig.axes[0]
    main_ax.set_xlabel(f"{label} ({feature})")
    main_ax.set_ylabel("SHAP (log-odds)")
    if feature in CATEGORY_LABELS:
        ticks = sorted(X[feature].unique().tolist())
        main_ax.set_xticks(ticks)
        rotation = 45 if len(ticks) > 6 else 20
        main_ax.set_xticklabels([CATEGORY_LABELS[feature][int(v)] for v in ticks], rotation=rotation, ha="right")
    # Variabel pewarna dipilih otomatis oleh SHAP; tampilkan kodenya sebagai label kategori.
    color_feature = None
    for ax in fig.axes[1:]:
        name = ax.get_ylabel().strip()
        color_feature = next((c for c, n in FEATURE_NAME_ID.items() if n == name or c == name), None)
        if color_feature in CATEGORY_LABELS:
            codes = sorted(X[color_feature].dropna().unique().tolist())
            ax.set_yticks(codes)
            ax.set_yticklabels([CATEGORY_LABELS[color_feature].get(int(float(c)), c) for c in codes])
    # Seragamkan ukuran semua tulisan di dalam gambar (sumbu, angka, skala warna, judul).
    for ax in fig.axes:
        ax.xaxis.label.set_size(DEPENDENCE_FONT)
        ax.yaxis.label.set_size(DEPENDENCE_FONT)
        ax.tick_params(labelsize=DEPENDENCE_FONT)
    for ax in fig.axes[1:]:                 # skala warna: beri jarak antara angka dan judulnya
        ax.yaxis.labelpad = 14
    gp.rapikan_sumbu(main_ax, grid_axis="")
    gp.koma_seluruh_gambar(fig)
    plt.tight_layout()
    plt.savefig(SHAP_DIR / filename, dpi=300)
    plt.close()


def perbaiki_panah_kecil(fig) -> None:
    """Koreksi bug shap.plots.waterfall: bila kontribusi lebih pendek dari kepala panah,
    batang panah bernilai negatif sehingga arah panah terbalik. Panjang total dan posisi
    tetap sama (hanya kepala panah yang digambar), arahnya mengikuti tanda kontribusi."""
    merah = matplotlib.colors.to_rgba(gp.MERAH)
    for ax in fig.axes:
        for p in ax.patches:
            if not isinstance(p, matplotlib.patches.FancyArrow):
                continue
            positif = np.allclose(p.get_facecolor(), merah)
            if positif and p._dx < 0:
                p.set_data(dx=1e-9)
            elif not positif and p._dx > 0:
                p.set_data(dx=-1e-9)


def waterfall(shap_values, row: int, title: str, filename: str) -> None:
    one = shap_values[row]
    data = one.data.astype(object).copy()
    for i, feature in enumerate(PREDICTORS):
        if feature in CATEGORY_LABELS:
            data[i] = CATEGORY_LABELS[feature].get(int(float(one.data[i])), one.data[i])
    explanation = shap.Explanation(values=one.values, base_values=one.base_values, data=data,
                                   feature_names=[FEATURE_NAME_ID[c] for c in PREDICTORS])
    with style_context(primary_color_positive=gp.MERAH, primary_color_negative=gp.BIRU,
                                  secondary_color_positive=gp.MERAH, secondary_color_negative=gp.BIRU):
        shap.plots.waterfall(explanation, max_display=10, show=False)
    fig = plt.gcf()
    perbaiki_panah_kecil(fig)
    fig.set_size_inches(10, 6)
    strip_plus_signs(fig)
    for ax in fig.axes:
        for text in ax.texts:
            text.set_fontsize(11)
        ax.set_yticklabels([re.sub(r"\s+", " ", t.get_text()) for t in ax.get_yticklabels()], fontsize=12)
    fig.axes[0].set_xlabel("Kontribusi SHAP (log-odds)", fontsize=10, labelpad=22)  # di bawah label E[f(X)]
    gp.koma_seluruh_gambar(fig)
    plt.tight_layout(rect=(0.04, 0.05, 0.98, 0.98))
    plt.savefig(SHAP_DIR / filename, dpi=300, bbox_inches="tight", pad_inches=0.10)
    plt.close()


def main() -> None:
    ensure_dirs(SHAP_DIR)
    _, _, X_test, y_test = load_split()
    model = joblib.load(TUNED_MODEL)
    tau = json.loads(THRESHOLD_JSON.read_text())["ambang_probabilitas"]

    X, _, y, _ = train_test_split(X_test, y_test, train_size=SAMPLE_SIZE, stratify=y_test,
                                  random_state=RANDOM_STATE)
    y = y.to_numpy()
    pred = (model.predict_proba(X)[:, 1] >= tau).astype(int)
    shap_values = shap.TreeExplainer(model)(X)
    labels = [FEATURE_NAME_ID[c] for c in X.columns]

    # Ringkasan pendukung Gambar 4.11–4.14 tanpa menyimpan baris responden.
    contributions = pd.DataFrame(shap_values.values, index=X.index, columns=X.columns)
    contributions.agg(["min", "max", "std"]).T.to_csv(SHAP_DIR / "sebaran_shap.csv")
    for col in ["_AGEG5YR", "GENHLTH", "_BMI5"]:
        group = X[col]
        if col == "_BMI5":
            group = pd.cut(group, [0, 22, 25, 27, 28, 29, 30, 31, 32, 35, 40, 45, 50, np.inf], right=False)
        stats = contributions[col].groupby(group, observed=True).agg(["size", "min", "median", "max"])
        stats.to_csv(SHAP_DIR / f"ringkasan_{col.lstrip('_')}.csv")

    # Tabel 4.6 - peringkat kontribusi global
    ranking = (pd.DataFrame({"variabel": labels, "kolom_model": X.columns,
                             "mean_abs_shap": np.abs(shap_values.values).mean(axis=0)})
               .sort_values("mean_abs_shap", ascending=False).reset_index(drop=True))
    ranking.insert(0, "peringkat", np.arange(1, len(ranking) + 1))
    ranking.to_csv(SHAP_DIR / "tabel_4_6_peringkat_mean_abs_shap.csv", index=False)

    display = shap.Explanation(values=shap_values.values, base_values=shap_values.base_values,
                               data=shap_values.data, feature_names=labels)

    plt.figure(figsize=(8, 5))
    with style_context(primary_color_positive=gp.BIRU, secondary_color_positive=gp.BIRU):
        shap.plots.bar(display, max_display=10, show=False)
    strip_plus_signs(plt.gcf())
    plt.xlabel("Rata-rata kontribusi absolut SHAP")
    plt.ylabel("Variabel prediktor")
    gp.koma_seluruh_gambar(plt.gcf())
    plt.tight_layout()
    plt.savefig(SHAP_DIR / "gambar_4_10_shap_bar.png", dpi=300)
    plt.close()

    plt.figure(figsize=(8, 5))
    # Tetapkan ulang urutan penggambaran titik untuk setiap grafik.
    np.random.seed(RANDOM_STATE)
    shap.plots.beeswarm(display, max_display=10, show=False, color=gp.CMAP_NILAI)
    plt.xlabel("SHAP (log-odds)")
    cbar_ax = plt.gcf().axes[-1]                       # skala warna: label dalam bahasa Indonesia
    cbar_ax.set_ylabel("Nilai variabel")
    cbar_ax.set_yticklabels(["Rendah", "Tinggi"])
    gp.koma_seluruh_gambar(plt.gcf())
    plt.tight_layout()
    plt.savefig(SHAP_DIR / "gambar_4_11_shap_beeswarm.png", dpi=300)
    plt.close()

    # Tiga variabel teratas, diurutkan seperti pada naskah (Gambar 4.12-4.14).
    top3 = set(ranking["kolom_model"][:3])
    for number, feature in enumerate([f for f in ("_BMI5", "_AGEG5YR", "GENHLTH") if f in top3]
                                     + [f for f in ranking["kolom_model"][:3] if f not in ("_BMI5", "_AGEG5YR", "GENHLTH")],
                                     start=12):
        label = FEATURE_NAME_ID[feature]
        dependence_plot(shap_values, X, feature, label,
                        f"gambar_4_{number}_dependence_{label.lower().replace(' ', '_')}.png")

    # Contoh individu: TP dengan skor tertinggi, FN dengan skor terendah, dan TN pertama.
    score = np.asarray(shap_values.base_values).reshape(-1) + shap_values.values.sum(axis=1)
    tp = np.where((y == 1) & (pred == 1))[0]
    fn = np.where((y == 1) & (pred == 0))[0]
    tn = np.where((y == 0) & (pred == 0))[0]
    examples = {"true_positive": int(tp[np.argmax(score[tp])]),
                "false_negative": int(fn[np.argmin(score[fn])]),
                "true_negative": int(tn[0])}
    waterfall(shap_values, examples["true_positive"], "Waterfall SHAP - Responden True Positive (Skor Tinggi)",
              "gambar_4_15_waterfall_true_positive.png")
    waterfall(shap_values, examples["false_negative"], "Waterfall SHAP - Responden False Negative (Skor Rendah)",
              "gambar_4_16_waterfall_false_negative.png")
    waterfall(shap_values, examples["true_negative"], "Waterfall SHAP - Responden True Negative",
              "waterfall_true_negative.png")

    info = {"n_sampel": len(X), "n_positif": int(y.sum()), "ambang_probabilitas": tau,
            "indeks_contoh": examples, "skor_log_odds_contoh": {k: float(score[v]) for k, v in examples.items()}}
    (SHAP_DIR / "info_sampel_shap.json").write_text(json.dumps(info, indent=2))

    print(ranking.round(4).to_string(index=False))
    print("Contoh waterfall:", examples)


if __name__ == "__main__":
    main()
