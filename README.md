# FinalSemhas — Kode Final Tugas Akhir

**Klasifikasi *self-reported diagnosed diabetes* dengan XGBoost dan SHAP berbasis data BRFSS 2021–2024,
beserta implementasi website GlucoVibe.**

Folder ini berisi seluruh kode penelitian dari data mentah sampai website, dalam urutan yang
sama dengan Bab 3 (metode) dan Bab 4 (hasil) pada naskah.

```
FinalSemhas/
├── README.md               ← dokumen ini
├── requirements.txt        ← library Python untuk pipeline
├── run_pipeline.sh         ← menjalankan tahap 01–09 berurutan
├── pipeline/               ← kode penelitian (Bab 3 & Bab 4)
│   ├── config.py               lokasi berkas, daftar variabel, label kategori, prepare_features()
│   ├── 01_pembersihan_data.py  membaca XPT, kode khusus BRFSS → missing, BMI ÷ 100, PHYSHLTH 88 → 0
│   ├── 02_pembentukan_dataset.py  kriteria inklusi/eksklusi + complete case → dataset final
│   ├── 03_pembagian_data.py    split 80:20 stratified + distribusi kelas tiap fold CV
│   ├── 04_eda.py               eksplorasi data (seluruh dataset final)
│   ├── 05_model_baseline.py    XGBoost tanpa vs dengan scale_pos_weight
│   ├── 06_tuning_hyperparameter.py  RandomizedSearchCV (25 kandidat × 5 fold, PR-AUC)
│   ├── 07_penentuan_ambang.py  ambang F1-maks dari prediksi out-of-fold data latih
│   ├── 08_evaluasi_model.py    evaluasi akhir pada data uji (tabel, confusion matrix, ROC, PR)
│   └── 09_interpretasi_shap.py SHAP global (bar, beeswarm, dependence) dan lokal (waterfall)
├── data/
│   ├── raw/                ← LLCP2021–2024.XPT (lihat data/raw/README.md)
│   └── processed/          ← hasil tahap 01–03 (parquet)
├── results/                ← semua tabel (.csv/.json) dan gambar (.png) hasil pipeline
│   ├── 01_pembersihan/  02_dataset/  04_eda/  model/  08_evaluasi/  09_shap/
├── backend/                ← API FastAPI (model + SHAP) untuk website
│   ├── app/main.py             aplikasi FastAPI
│   ├── app/api/routes.py       GET /health, POST /predict
│   ├── app/schemas/inputs.py   validasi 11 isian formulir (Pydantic)
│   ├── app/services/feature_mapping.py  isian formulir → 10 fitur model (aturan sama dengan pipeline)
│   ├── app/services/model_service.py    prediksi kategori + kontribusi SHAP
│   ├── model/                  xgboost_tuned.joblib + ambang_operasional.json (disalin oleh tahap 07)
│   └── tests/test_backend.py   uji pemetaan fitur, validasi, dan paritas dengan data uji
└── web/                    ← frontend Next.js 14 (GlucoVibe)
```

## Alur penelitian

| Tahap | Skrip | Isi | Hasil utama |
|---|---|---|---|
| 1 | `01_pembersihan_data.py` | Membaca 4 berkas BRFSS; kode tidak tahu/menolak → missing | 1.774.818 baris |
| 2 | `02_pembentukan_dataset.py` | Target DIABETE4: 1 → diabetes, 3 → tidak; buang 2, 4, 7, 9, kosong; complete case | **1.216.444** observasi (diabetes 172.609 = 14,19%) |
| 3 | `03_pembagian_data.py` | Split 80:20 stratified, `random_state=42` | latih 973.155, uji 243.289 |
| 4 | `04_eda.py` | Proporsi dan distribusi per kelas | Gambar 4.1–4.5, tabel karakteristik |
| 5 | `05_model_baseline.py` | XGBoost bawaan, tanpa vs dengan `scale_pos_weight` = 6,0474 | Tabel 4.2 |
| 6 | `06_tuning_hyperparameter.py` | RandomizedSearchCV, 25 kandidat × 5 fold, metrik PR-AUC | lr 0,03; depth 5; 500 pohon; subsample 0,8; colsample 0,7 |
| 7 | `07_penentuan_ambang.py` | Ambang F1-maks pada prediksi out-of-fold data latih | τ = 0,6284 (0,53 log-odds) |
| 8 | `08_evaluasi_model.py` | Evaluasi satu kali pada data uji | ROC-AUC 0,8131; PR-AUC 0,4005; precision 0,3512; recall 0,6269; F1 0,4502 |
| 9 | `09_interpretasi_shap.py` | TreeExplainer pada 10.000 sampel uji | 3 teratas: kelompok usia, kesehatan umum, BMI |

**Pencegahan kebocoran data:** `year` dan `DIABETE4` tidak masuk ke fitur; `scale_pos_weight`,
hyperparameter, dan ambang hanya ditentukan dari data latih; data uji hanya dipakai di tahap 08 dan 09.

## Menjalankan pipeline

```bash
pip install -r requirements.txt
bash run_pipeline.sh        # semua tahap (±30–45 menit, tuning ±10 menit)
bash run_pipeline.sh 4      # mulai dari tahap 04 jika data/processed/ sudah ada
```

Setiap skrip juga bisa dijalankan sendiri, misalnya `cd pipeline && python3 08_evaluasi_model.py`.
macOS membutuhkan `brew install libomp` untuk XGBoost.

## Menjalankan website

```bash
# 1. Backend (terminal 1)
cd backend
pip install -r requirements-dev.txt
uvicorn app.main:app --port 8000          # cek http://127.0.0.1:8000/health dan /docs
python -m pytest -q                        # pengujian backend

# 2. Frontend (terminal 2)
cd web
npm install
npm run dev                                # buka http://localhost:3001
```

Frontend memanggil `/api/predict` (Next.js), lalu diteruskan ke backend di `API_URL`
(bawaan `http://127.0.0.1:8000`).

**Deploy:** frontend di Vercel (https://glucovibe-web.vercel.app); backend disiapkan untuk Railway
(`backend/Procfile`, set `API_URL` di Vercel ke alamat Railway).

## Catatan

- Semua proporsi adalah proporsi **sampel** (tanpa bobot survei `_LLCPWT`).
- Probabilitas model tidak terkalibrasi karena memakai `scale_pos_weight`; website hanya
  menampilkan kategori di atas/di bawah ambang dan kontribusi SHAP (skala log-odds).
- Website bukan alat diagnosis medis.

## Satu repositori, dua layanan

Seluruh kode penelitian dan aplikasi berada pada repositori ini. Dua layanan mengambil bagian
yang berbeda dari repositori yang sama:

| Layanan | Folder akar (Root Directory) | Berkas konfigurasi |
|---|---|---|
| Vercel (frontend) | `web` | `web/package.json` |
| Railway (backend) | `backend` | `backend/Procfile` |

Pada Vercel, atur **Settings → Build & Development Settings → Root Directory = `web`**.
Pada Railway, atur **Settings → Source → Root Directory = `backend`**. Variabel `API_URL` di
Vercel diarahkan ke alamat publik layanan Railway.

Alamat aplikasi: https://glucovibe-web.vercel.app
