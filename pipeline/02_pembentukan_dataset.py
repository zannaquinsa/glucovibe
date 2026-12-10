"""Tahap 02 - Pembentukan dataset penelitian (kriteria inklusi dan eksklusi).

Masukan : data/processed/01_brfss_2021_2024_bersih.parquet
Keluaran: data/processed/02_dataset_final.parquet
          results/02_dataset/tabel_3_3_alur_eksklusi.csv
          results/02_dataset/dataset_per_tahun.csv

Definisi target (DIABETE4):
    1 = pernah didiagnosis diabetes         -> kelas 1
    3 = tidak pernah didiagnosis diabetes   -> kelas 0
    2 = diabetes hanya saat hamil (gestasional), 4 = prediabetes/borderline,
    7/9/kosong = tidak tahu/menolak         -> dikeluarkan
Setelah itu hanya baris dengan 10 prediktor lengkap (complete case) yang dipakai.
"""

from __future__ import annotations

import pandas as pd

from config import (CLEANED_PARQUET, DATASET_DIR, FINAL_PARQUET, PREDICTORS, TARGET,
                    TARGET_RAW, ensure_dirs)


def main() -> None:
    ensure_dirs(DATASET_DIR)
    df = pd.read_parquet(CLEANED_PARQUET)
    raw = df[TARGET_RAW]

    steps = [("Data mentah BRFSS 2021-2024", len(df))]
    steps.append(("Setelah eksklusi jawaban tidak tahu/menolak/kosong pada status diabetes",
                  int(raw.isin([1, 2, 3, 4]).sum())))
    steps.append(("Setelah eksklusi prediabetes/borderline (DIABETE4 = 4)", int(raw.isin([1, 2, 3]).sum())))
    steps.append(("Setelah eksklusi diabetes gestasional (DIABETE4 = 2)", int(raw.isin([1, 3]).sum())))

    analysis = df.loc[raw.isin([1, 3])].reset_index(drop=True)
    analysis[TARGET] = (analysis[TARGET_RAW] == 1).astype("int64")

    final = analysis.loc[analysis[PREDICTORS].notna().all(axis=1)].reset_index(drop=True)
    final["SEXVAR"] = final["SEXVAR"].astype("int64")
    steps.append(("Setelah eksklusi missing pada variabel prediktor (dataset final)", len(final)))

    final = final[["year", TARGET_RAW, TARGET] + PREDICTORS]
    final.to_parquet(FINAL_PARQUET, index=False)

    flow = pd.DataFrame(steps, columns=["tahap", "jumlah_observasi"])
    flow["dikeluarkan_kumulatif"] = flow["jumlah_observasi"].iloc[0] - flow["jumlah_observasi"]
    flow.to_csv(DATASET_DIR / "tabel_3_3_alur_eksklusi.csv", index=False)

    per_year = (final.groupby("year")[TARGET]
                .agg(n="size", diabetes="sum")
                .assign(tidak_diabetes=lambda d: d["n"] - d["diabetes"],
                        persen_diabetes=lambda d: (d["diabetes"] / d["n"] * 100).round(2))
                .reset_index())
    per_year.to_csv(DATASET_DIR / "dataset_per_tahun.csv", index=False)

    print(flow.to_string(index=False))
    print()
    print(per_year.to_string(index=False))
    print(f"\nDataset final: {len(final):,} observasi; diabetes = {int(final[TARGET].sum()):,} "
          f"({final[TARGET].mean() * 100:.2f}%)")


if __name__ == "__main__":
    main()
