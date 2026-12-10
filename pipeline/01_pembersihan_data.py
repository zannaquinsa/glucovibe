"""Tahap 01 - Pembacaan dan pembersihan data BRFSS 2021-2024.

Masukan : data/raw/LLCP2021.XPT ... LLCP2024.XPT (berkas SAS Transport dari CDC)
Keluaran: data/processed/01_brfss_2021_2024_bersih.parquet
          results/01_pembersihan/missing_per_variabel.csv
          results/01_pembersihan/missing_per_tahun.csv

Langkah:
1. Membaca keempat berkas XPT per bagian (chunk) dan mengambil kolom target + 10 prediktor.
2. Mengubah kode khusus BRFSS (7/77 = tidak tahu, 9/99 = menolak, dst.) menjadi missing
   sesuai codebook, mengubah PHYSHLTH 88 (tidak ada hari buruk) menjadi 0, dan membagi
   _BMI5 dengan 100 karena BRFSS menyimpan BMI dengan dua desimal implisit.
3. Belum ada baris yang dibuang; eksklusi dilakukan pada tahap 02.
"""

from __future__ import annotations

import pandas as pd

from config import (CLEANED_PARQUET, CLEANING_DIR, PREDICTORS, PROCESSED_DIR, RAW_DIR,
                    TARGET_RAW, YEARS, ensure_dirs)

CHUNKSIZE = 100_000

# Kode yang dianggap valid untuk tiap prediktor; nilai lain menjadi missing.
VALID_CODES = {
    "SEXVAR": range(1, 3),      # 1 laki-laki, 2 perempuan
    "_AGEG5YR": range(1, 14),   # 1 = 18-24 ... 13 = 80+, 14 = tidak tahu/menolak
    "_SMOKER3": range(1, 5),    # 9 = tidak tahu/menolak
    "_TOTINDA": range(1, 3),    # 9 = tidak tahu/menolak
    "GENHLTH": range(1, 6),     # 7 = tidak tahu, 9 = menolak
    "EDUCA": range(1, 7),       # 9 = menolak
    "EMPLOY1": range(1, 9),     # 9 = menolak
    "INCOME3": range(1, 12),    # 77 = tidak tahu, 99 = menolak
}


def find_raw_file(year: int):
    matches = sorted(RAW_DIR.glob(f"LLCP{year}.XPT*"))
    if not matches:
        raise FileNotFoundError(
            f"Berkas LLCP{year}.XPT tidak ditemukan di {RAW_DIR}. Lihat data/raw/README.md."
        )
    return matches[0]


def clean_chunk(chunk: pd.DataFrame, year: int) -> pd.DataFrame:
    out = pd.DataFrame({"year": year, TARGET_RAW: chunk[TARGET_RAW].to_numpy()})
    for col, valid in VALID_CODES.items():
        s = chunk[col]
        out[col] = s.where(s.isin(list(valid))).to_numpy()

    bmi = chunk["_BMI5"]
    out["_BMI5"] = (bmi / 100.0).to_numpy()

    phys = chunk["PHYSHLTH"].replace(88, 0)          # 88 = tidak ada hari buruk
    out["PHYSHLTH"] = phys.where(phys.isin(list(range(0, 31)))).to_numpy()  # 77/99 -> missing
    return out[["year", TARGET_RAW] + PREDICTORS]


def main() -> None:
    ensure_dirs(PROCESSED_DIR, CLEANING_DIR)
    parts = []
    for year in YEARS:
        path = find_raw_file(year)
        print(f"[{year}] membaca {path.name}", flush=True)
        reader = pd.read_sas(path, format="xport", chunksize=CHUNKSIZE)
        for chunk in reader:
            parts.append(clean_chunk(chunk[[TARGET_RAW] + PREDICTORS], year))
        reader.close()

    df = pd.concat(parts, ignore_index=True)
    df.to_parquet(CLEANED_PARQUET, index=False)

    n = len(df)
    missing = pd.DataFrame({
        "variabel": PREDICTORS,
        "missing_n": [int(df[c].isna().sum()) for c in PREDICTORS],
    })
    missing["missing_persen"] = (missing["missing_n"] / n * 100).round(2)
    missing.to_csv(CLEANING_DIR / "missing_per_variabel.csv", index=False)

    per_year = df.groupby("year").agg(
        n_baris=(TARGET_RAW, "size"),
        lengkap_semua_prediktor=(PREDICTORS[0], lambda s: int(df.loc[s.index, PREDICTORS].notna().all(axis=1).sum())),
    ).reset_index()
    per_year.to_csv(CLEANING_DIR / "missing_per_tahun.csv", index=False)

    print(f"Total baris data mentah: {n:,}")
    print(missing.to_string(index=False))
    print(f"Tersimpan: {CLEANED_PARQUET}")


if __name__ == "__main__":
    main()
