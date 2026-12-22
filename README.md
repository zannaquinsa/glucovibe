# Klasifikasi status diabetes berdasarkan data BRFSS 2021–2024

Penelitian ini menggunakan XGBoost untuk mengklasifikasikan status diabetes berdasarkan sepuluh prediktor nonlaboratorium. Status diabetes ditentukan dari jawaban responden atas pertanyaan apakah mereka pernah didiagnosis diabetes (`DIABETE4`). Kontribusi tiap prediktor terhadap hasil klasifikasi dianalisis dengan SHAP.

[Daftar tabel dan gambar beserta kode pengolahannya](MULAI-DI-SINI.md)

## Pengolahan data

Keempat berkas [BRFSS](data/raw/README.md) memuat 1.774.818 observasi. Tahap 01 menyeragamkan kode jawaban dan satuan pengukuran. Pada tahap 02, jawaban “ya” diberi label 1 dan “tidak” diberi label 0. Riwayat diabetes gestasional, pradiabetes, jawaban yang tidak pasti, dan data yang tidak lengkap dikeluarkan dari analisis.

Dari 1.216.444 observasi yang memenuhi kriteria, 172.609 (14,19%) termasuk kelas positif. Tahap 03 membagi data secara terstratifikasi menjadi 973.155 observasi latih dan 243.289 observasi uji dengan `random_state=42`. Analisis deskriptif pada tahap 04 mencakup seluruh sampel akhir tanpa pembobotan survei.

## Pemodelan dan evaluasi

- Tahap 05 membandingkan XGBoost dengan dan tanpa pembobotan kelas pada data uji. Tabel 4.2 juga membandingkan kedua model pada jumlah prediksi positif yang sama.
- Tahap 06 menguji 25 kombinasi hiperparameter dengan validasi silang lima lipatan pada data latih. Pemilihan model didasarkan pada PR-AUC.
- Tahap 07 memilih ambang dengan F1 tertinggi dari prediksi *out-of-fold* pada data latih. Ambang yang diperoleh sebesar 0,6284.
- Tahap 08 mengevaluasi model akhir pada data uji. ROC-AUC mencapai 0,8131 dan PR-AUC 0,4005. Pada ambang terpilih, presisi sebesar 0,3512, sensitivitas 0,6269, dan F1 sebesar 0,4502. [Hasil evaluasi](results/08_evaluasi/metrik_model_final.json)
- Tahap 09 menghitung nilai SHAP untuk 10.000 observasi uji. Kelompok usia, kesehatan umum, dan indeks massa tubuh memiliki rata-rata nilai absolut SHAP tertinggi.

## Menjalankan analisis

Kode setiap tahap ada di `pipeline/`. Daftar prediktor, label kategori, dan lokasi berkas diatur dalam [config.py](pipeline/config.py). Di macOS, XGBoost memerlukan OpenMP yang dapat dipasang dengan `brew install libomp`.

Jalankan perintah berikut dari direktori `GlucoVibe-Ujian`.

```bash
python3 -m pip install -r requirements.txt
bash run_pipeline.sh
```

Untuk melanjutkan dari tahap 04 dengan data yang sudah tersedia di `data/processed/`, gunakan `bash run_pipeline.sh 4`. Untuk menjalankan satu tahap saja, misalnya evaluasi, gunakan `python3 pipeline/08_evaluasi_model.py`. Hasil baru akan menimpa berkas dengan nama yang sama.

## Aplikasi GlucoVibe

[Aplikasi GlucoVibe](https://glucovibe-web.vercel.app) menggunakan model dan ambang yang tersimpan di `backend/model/`. Hasil klasifikasi ditampilkan bersama kontribusi prediktor. Skor model belum dikalibrasi sebagai probabilitas risiko individu. Hasil aplikasi tidak dapat digunakan untuk menegakkan diagnosis.

[Petunjuk menjalankan aplikasi secara lokal](web/README.md)
