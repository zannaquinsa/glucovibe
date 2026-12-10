# Data mentah BRFSS

Berkas XPT mentah **tidak disertakan** di repositori ini karena ukurannya sekitar 1 GB per tahun.

Unduh empat berkas berikut dari situs resmi CDC, lalu letakkan di folder ini dengan nama persis
seperti di bawah:

| Tahun | Berkas | Sumber |
|---|---|---|
| 2021 | `LLCP2021.XPT` | https://www.cdc.gov/brfss/annual_data/2021/files/LLCP2021XPT.zip |
| 2022 | `LLCP2022.XPT` | https://www.cdc.gov/brfss/annual_data/2022/files/LLCP2022XPT.zip |
| 2023 | `LLCP2023.XPT` | https://www.cdc.gov/brfss/annual_data/2023/files/LLCP2023XPT.zip |
| 2024 | `LLCP2024.XPT` | https://www.cdc.gov/brfss/annual_data/2024/files/LLCP2024XPT.zip |

Setelah berkas tersedia, jalankan `bash run_pipeline.sh` dari akar repositori. Hasil antara
(parquet) sudah tersedia di `data/processed/`, sehingga pipeline juga dapat dimulai dari tahap 04.
