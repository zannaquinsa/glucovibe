# Klasifikasi status diabetes berdasarkan data BRFSS 2021–2024

Penelitian ini menggunakan XGBoost untuk mengklasifikasikan status diabetes berdasarkan sepuluh prediktor nonlaboratorium. Status diabetes ditentukan dari jawaban responden atas pertanyaan apakah mereka pernah didiagnosis diabetes (`DIABETE4`). Kontribusi tiap prediktor terhadap hasil klasifikasi dianalisis dengan SHAP.

[Daftar tabel dan gambar beserta kode pengolahannya](MULAI-DI-SINI.md)

## Pengolahan data

Keempat berkas [BRFSS](data/raw/README.md) memuat 1.774.818 observasi. Tahap 01 menyeragamkan kode jawaban dan satuan pengukuran. Pada tahap 02, jawaban “ya” diberi label 1 dan “tidak” diberi label 0. Riwayat diabetes gestasional, pradiabetes, jawaban yang tidak pasti, dan data yang tidak lengkap dikeluarkan dari analisis.

Dari 1.216.444 observasi yang memenuhi kriteria, 172.609 (14,19%) termasuk kelas positif. Tahap 03 membagi data secara terstratifikasi menjadi 973.155 observasi latih dan 243.289 observasi uji dengan `random_state=42`. Analisis deskriptif pada tahap 04 mencakup seluruh sampel akhir tanpa pembobotan survei.

## Pemodelan dan evaluasi

- Tahap 05 membandingkan XGBoost dengan dan tanpa pembobotan kelas pada data uji. Tabel 4.2 juga membandingkan kedua model pada jumlah prediksi positif yang sama.
- Tahap 06 menguji 25 kombinasi hiperparameter dengan validasi silang lima lipatan pada data latih. Pemilihan model didasarkan pada PR-AUC.
- Tahap 07 memilih ambang dengan F1 tertinggi dari prediksi *out-of-fold* pada data latih. Ambang yang diperoleh sebesar 0,6283713579177856. Angka 0,6284 di tabel hanya untuk tampilan.
- Tahap 08 mengevaluasi model akhir pada data uji. ROC-AUC mencapai 0,8131 dan PR-AUC 0,4005. Pada ambang terpilih, presisi sebesar 0,3512, sensitivitas 0,6269, dan F1 sebesar 0,4502. [Hasil evaluasi](results/08_evaluasi/metrik_model_final.json)
- Tahap 09 menghitung nilai SHAP untuk 10.000 observasi uji. Kelompok usia, kesehatan umum, dan indeks massa tubuh memiliki rata-rata nilai absolut SHAP tertinggi.

- Tahap 11 (pasca-audit) menghitung interval kepercayaan bootstrap 95% untuk ROC-AUC, PR-AUC dan F1 model akhir, rata-rata skor sigmoid pada data uji, rentang kestabilan ambang, serta rata-rata SHAP status merokok per kategori. Tahap ini tidak mengubah keluaran tahap 01–10. [Lihat keluaran](results/10_tambahan/tahap_11_pendukung.json)
- Tahap 10 menghitung ulang statistik pendukung, ambang pembanding, perbedaan kategori dan interval persentil bootstrap berpasangan atas 1.000 sampel ulang observasi uji. [Lihat keluaran](results/10_tambahan/analisis_bab_4.txt).

## Reproduksi grafik dan tabel

Nilai RANDOM_STATE 42 digunakan saat pembagian, pemodelan, pemilihan sampel dan bootstrap. Tahap 09 mengatur ulang seed NumPy sebelum beeswarm dan masing-masing dependence plot. Gambar 4.9 digambar dari CSV yang dibaca kembali agar presisi kolom ambang konsisten dengan arsip. Gunakan tabel_4_1_proporsi_per_kategori.csv untuk mereproduksi Tabel 4.1. Berkas karakteristik lama tetap tersedia untuk statistik per kelas.

## Menjalankan analisis

Kode setiap tahap ada di `pipeline/`. Daftar prediktor, label kategori, dan lokasi berkas diatur dalam [config.py](pipeline/config.py). Di macOS, XGBoost memerlukan OpenMP yang dapat dipasang dengan `brew install libomp`.

Jalankan perintah berikut dari direktori `GlucoVibe-Ujian`.

```bash
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
bash run_pipeline.sh
```

Untuk melanjutkan dari tahap 04 dengan data yang sudah tersedia di `data/processed/`, gunakan `bash run_pipeline.sh 4`. Untuk menjalankan satu tahap saja, misalnya evaluasi, gunakan `python3 pipeline/08_evaluasi_model.py`. Hasil baru akan menimpa berkas dengan nama yang sama.

Gunakan Python 3.11.6 untuk mencocokkan lingkungan pengujian. Tidak perlu menjalankan analisis dari awal untuk demo. Untuk tahap tambahan saja, jalankan python3 pipeline/10_analisis_tambahan.py. Jika hasil model berubah, tinjau kembali angka di web/lib/config.ts karena halaman informasi memakai konstanta. Uji frontend dijalankan dengan `npm test` di folder web (Node.js ≥ 22.18).

## Aplikasi GlucoVibe

[Aplikasi GlucoVibe](https://glucovibe-web.vercel.app) menggunakan model dan ambang yang tersimpan di `backend/model/`. Hasil klasifikasi ditampilkan bersama kontribusi prediktor. Skor model belum dikalibrasi sebagai probabilitas risiko individu. Hasil aplikasi tidak dapat digunakan untuk menegakkan diagnosis.

[Petunjuk menjalankan aplikasi secara lokal](web/README.md)
