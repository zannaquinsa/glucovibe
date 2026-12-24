"""Tahap 04 - Eksplorasi data (Subbab 4.1).

Analisis deskriptif mencakup seluruh sampel akhir. Proporsi dihitung tanpa bobot survei BRFSS.

Masukan : data/processed/02_dataset_final.parquet
Keluaran: results/04_eda/tabel_4_1_karakteristik_responden.csv
          results/04_eda/tabel_4_1_proporsi_per_kategori.csv
          results/04_eda/gambar_4_1_distribusi_kelas.png
          results/04_eda/gambar_4_2_proporsi_usia.png
          results/04_eda/gambar_4_3_distribusi_bmi.png
          results/04_eda/gambar_4_4_proporsi_kesehatan_umum.png
          results/04_eda/gambar_4_5_proporsi_pendapatan.png
"""

from __future__ import annotations

import matplotlib
import matplotlib.ticker
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

import gaya_plot as gp
from config import CATEGORY_LABELS, CLASS_LABELS, EDA_DIR, FINAL_PARQUET, TARGET, ensure_dirs

gp.terapkan_rc()

DPI = 300
CATEGORICAL = ["SEXVAR", "_AGEG5YR", "_SMOKER3", "_TOTINDA", "GENHLTH", "EDUCA", "EMPLOY1", "INCOME3"]
NUMERIC = ["_BMI5", "PHYSHLTH"]
BAR_COLOR = gp.BIRU                      # batang proporsi
WARNA_KELAS = [gp.NAVY, gp.ABU_BIRU]     # Diabetes, Tidak diabetes


def characteristics_table(df: pd.DataFrame) -> pd.DataFrame:
    rows = []
    for var in CATEGORICAL:
        for cls, cls_name in CLASS_LABELS.items():
            sub = df[df[TARGET] == cls]
            for code, n in sub[var].value_counts().sort_index().items():
                rows.append({"variabel": var, "kategori": CATEGORY_LABELS[var].get(int(code), code),
                             "kelas": cls_name, "n": int(n),
                             "persen_dalam_kelas": round(n / len(sub) * 100, 2)})
    for var in NUMERIC:
        for cls, cls_name in CLASS_LABELS.items():
            v = df.loc[df[TARGET] == cls, var]
            rows.append({"variabel": var, "kategori": "rata-rata (SD); median", "kelas": cls_name,
                         "n": len(v), "mean": round(v.mean(), 2), "sd": round(v.std(), 2),
                         "median": round(v.median(), 2)})
    return pd.DataFrame(rows)


def proportion_bar(df, var, labels, xlabel, filename, figsize, rotation):
    prop = df.groupby(var)[TARGET].mean().reset_index()
    prop["label"] = prop[var].map(labels)
    prop["persen"] = prop[TARGET] * 100
    plt.figure(figsize=figsize)
    ax = sns.barplot(x="label", y="persen", data=prop, color=BAR_COLOR)
    ax.set_xlabel(xlabel)
    ax.set_ylabel("Proporsi dalam sampel (%)")
    ax.tick_params(axis="x", rotation=rotation)
    for patch in ax.patches:
        ax.annotate(gp.dec(patch.get_height(), 1), (patch.get_x() + patch.get_width() / 2, patch.get_height()),
                    ha="center", va="bottom", fontsize=8)
    gp.rapikan_sumbu(ax, "y")
    gp.sumbu_koma(ax, d=0, sumbu="y")
    plt.tight_layout()
    plt.savefig(EDA_DIR / filename, dpi=DPI)
    plt.close()


def main() -> None:
    ensure_dirs(EDA_DIR)
    df = pd.read_parquet(FINAL_PARQUET)
    df["kelas"] = df[TARGET].map(CLASS_LABELS)

    # Tabel 4.1 memakai jumlah responden tiap kategori sebagai penyebut.
    rows = []
    for col in CATEGORICAL:
        for code, group in df.groupby(col, sort=True):
            positive = int(group[TARGET].sum())
            rows.append({"variabel": col, "kode": int(code),
                         "kategori": CATEGORY_LABELS[col][int(code)], "jumlah": len(group),
                         "diabetes": positive, "proporsi_diabetes_persen": round(100 * positive / len(group), 2)})
    pd.DataFrame(rows).to_csv(EDA_DIR / "tabel_4_1_proporsi_per_kategori.csv", index=False)
    characteristics_table(df).to_csv(EDA_DIR / "tabel_4_1_karakteristik_responden.csv", index=False)

    # Gambar 4.1 - distribusi kelas
    order = ["Diabetes", "Tidak diabetes"]
    counts = df["kelas"].value_counts().reindex(order)
    plt.figure(figsize=(6, 4))
    ax = plt.gca()
    bars = ax.bar(order, counts.to_numpy(), color=WARNA_KELAS, width=0.55)
    gp.rapikan_sumbu(ax, "y")
    ax.set_ylim(0, counts.max() * 1.12)
    ax.set_xlabel("Status diabetes terdiagnosis")
    ax.set_ylabel("Jumlah responden")
    for bar in bars:
        ax.annotate(f"{bar.get_height():,.0f}".replace(",", "."), (bar.get_x() + bar.get_width() / 2, bar.get_height()),
                    ha="center", va="bottom", fontsize=9)
    ax.yaxis.set_major_formatter(matplotlib.ticker.FuncFormatter(lambda v, _: f"{v:,.0f}".replace(",", ".")))
    plt.tight_layout()
    plt.savefig(EDA_DIR / "gambar_4_1_distribusi_kelas.png", dpi=DPI)
    plt.close()

    # Gambar 4.2 - proporsi diabetes per kelompok usia (label 80+ dipendekkan menjadi ">=80")
    age_labels = {**CATEGORY_LABELS["_AGEG5YR"], 13: "≥80"}
    proportion_bar(df, "_AGEG5YR", age_labels, "Kelompok usia", "gambar_4_2_proporsi_usia.png", (8, 4.5), 45)

    # Gambar 4.3 - distribusi BMI per kelas, median ditulis di samping boxplot
    plt.figure(figsize=(7, 4.5))
    ax = plt.gca()
    data = [df.loc[df["kelas"] == c, "_BMI5"].to_numpy() for c in order]
    bp = ax.boxplot(data, patch_artist=True, widths=0.5, medianprops={"color": "black"},
                    flierprops={"marker": "o", "markersize": 3, "markerfacecolor": "none",
                                "markeredgecolor": gp.ABU, "alpha": 0.5})
    for patch, color in zip(bp["boxes"], WARNA_KELAS):
        patch.set_facecolor(color)
        patch.set_alpha(0.9)
    ax.set_xlim(0.5, 2.85)
    ax.set_xticks([1, 2])
    ax.set_xticklabels(order)
    medians = df.groupby("kelas")["_BMI5"].median()
    for i, c in enumerate(order):
        ax.annotate(f"Median = {gp.dec(medians[c], 2)}", (i + 1.25, medians[c]), xytext=(6, 0),
                    textcoords="offset points", ha="left", va="center", fontsize=9, weight="bold")
    gp.rapikan_sumbu(ax, "y")
    plt.xlabel("Status diabetes terdiagnosis")
    plt.ylabel("BMI (kg/m²)")
    plt.tight_layout()
    plt.savefig(EDA_DIR / "gambar_4_3_distribusi_bmi.png", dpi=DPI)
    plt.close()

    # Gambar 4.4 dan 4.5
    proportion_bar(df, "GENHLTH", CATEGORY_LABELS["GENHLTH"], "Status kesehatan umum",
                   "gambar_4_4_proporsi_kesehatan_umum.png", (7, 4), 30)
    proportion_bar(df, "INCOME3", CATEGORY_LABELS["INCOME3"], "Pendapatan rumah tangga",
                   "gambar_4_5_proporsi_pendapatan.png", (9, 4.5), 45)

    print("EDA selesai:", sorted(p.name for p in EDA_DIR.iterdir()))


if __name__ == "__main__":
    main()
