# Data BRFSS 2021–2024

Data berasal dari [Behavioral Risk Factor Surveillance System (BRFSS), CDC](https://www.cdc.gov/brfss/annual_data/annual_data.htm). Setiap berkas SAS Transport (.XPT) memuat data survei untuk satu tahun.

[Tahap pembersihan data](../../pipeline/01_pembersihan_data.py) membaca LLCP2021.XPT, LLCP2022.XPT, LLCP2023.XPT, dan LLCP2024.XPT dari direktori ini. Jika berkas disimpan di lokasi lain, alamat direktori dapat diatur melalui variabel lingkungan `BRFSS_RAW_DIR`.
