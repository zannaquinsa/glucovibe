# Kode dan hasil analisis Bab 3 dan 4

Nomor tabel dan gambar mengikuti nama berkas di direktori `results/`. Urutan baris mengikuti tahap pengolahan data.

| Hasil analisis | Skrip |
|---|---|
| [Rekap data hilang](results/01_pembersihan) | [01_pembersihan_data](pipeline/01_pembersihan_data.py) |
| [Tabel 3.3 – alur eksklusi](results/02_dataset/tabel_3_3_alur_eksklusi.csv) | [02_pembentukan_dataset](pipeline/02_pembentukan_dataset.py) |
| [Tabel 4.3 – distribusi kelas per fold CV](results/02_dataset/tabel_4_3_distribusi_kelas_per_fold_cv.csv) | [03_pembagian_data](pipeline/03_pembagian_data.py) |
| [Gambar 4.1 – distribusi kelas](results/04_eda/gambar_4_1_distribusi_kelas.png) | [04_eda](pipeline/04_eda.py) |
| [Gambar 4.2 – proporsi usia](results/04_eda/gambar_4_2_proporsi_usia.png) | [04_eda](pipeline/04_eda.py) |
| [Gambar 4.3 – distribusi BMI](results/04_eda/gambar_4_3_distribusi_bmi.png) | [04_eda](pipeline/04_eda.py) |
| [Gambar 4.4 – proporsi kesehatan umum](results/04_eda/gambar_4_4_proporsi_kesehatan_umum.png) | [04_eda](pipeline/04_eda.py) |
| [Gambar 4.5 – proporsi pendapatan](results/04_eda/gambar_4_5_proporsi_pendapatan.png) | [04_eda](pipeline/04_eda.py) |
| [Tabel 4.1 – proporsi diabetes dalam setiap kategori](results/04_eda/tabel_4_1_proporsi_per_kategori.csv) | [04_eda](pipeline/04_eda.py) |
| [Tabel 4.2 – titik operasi setara](results/model/tabel_4_2_titik_operasi_setara.csv) | [05_model_baseline](pipeline/05_model_baseline.py) |
| [Hasil pencarian hiperparameter](results/model/hasil_randomized_search.csv) | [06_tuning_hyperparameter](pipeline/06_tuning_hyperparameter.py) |
| [Gambar 4.9 – metrik vs ambang cv](results/model/gambar_4_9_metrik_vs_ambang_cv.png) | [07_penentuan_ambang](pipeline/07_penentuan_ambang.py) |
| [Gambar 4.6 – confusion matrix](results/08_evaluasi/gambar_4_6_confusion_matrix.png) | [08_evaluasi_model](pipeline/08_evaluasi_model.py) |
| [Gambar 4.7 – kurva ROC](results/08_evaluasi/gambar_4_7_kurva_roc.png) | [08_evaluasi_model](pipeline/08_evaluasi_model.py) |
| [Gambar 4.8 – kurva PR](results/08_evaluasi/gambar_4_8_kurva_pr.png) | [08_evaluasi_model](pipeline/08_evaluasi_model.py) |
| [Tabel 4.4 – perbandingan kinerja model](results/08_evaluasi/tabel_4_4_perbandingan_kinerja_model.csv) | [08_evaluasi_model](pipeline/08_evaluasi_model.py) |
| [Tabel 4.5 – tradeoff ambang data uji](results/08_evaluasi/tabel_4_5_tradeoff_ambang_data_uji.csv) | [08_evaluasi_model](pipeline/08_evaluasi_model.py) |
| [Gambar 4.10 – SHAP bar](results/09_shap/gambar_4_10_shap_bar.png) | [09_interpretasi_shap](pipeline/09_interpretasi_shap.py) |
| [Gambar 4.11 – SHAP beeswarm](results/09_shap/gambar_4_11_shap_beeswarm.png) | [09_interpretasi_shap](pipeline/09_interpretasi_shap.py) |
| [Gambar 4.12 – dependence BMI](results/09_shap/gambar_4_12_dependence_bmi.png) | [09_interpretasi_shap](pipeline/09_interpretasi_shap.py) |
| [Gambar 4.13 – dependence kelompok usia](results/09_shap/gambar_4_13_dependence_kelompok_usia.png) | [09_interpretasi_shap](pipeline/09_interpretasi_shap.py) |
| [Gambar 4.14 – dependence kesehatan umum](results/09_shap/gambar_4_14_dependence_kesehatan_umum.png) | [09_interpretasi_shap](pipeline/09_interpretasi_shap.py) |
| [Gambar 4.15 – waterfall true positive](results/09_shap/gambar_4_15_waterfall_true_positive.png) | [09_interpretasi_shap](pipeline/09_interpretasi_shap.py) |
| [Gambar 4.16 – waterfall false negative](results/09_shap/gambar_4_16_waterfall_false_negative.png) | [09_interpretasi_shap](pipeline/09_interpretasi_shap.py) |
| [Tabel 4.6 – peringkat rata-rata nilai absolut SHAP](results/09_shap/tabel_4_6_peringkat_mean_abs_shap.csv) | [09_interpretasi_shap](pipeline/09_interpretasi_shap.py) |
| [Tabel pendukung, statistik per kelas](results/04_eda/tabel_4_1_karakteristik_responden.csv) | [04_eda](pipeline/04_eda.py) |
| [Sebaran dan ringkasan SHAP per kelompok](results/09_shap/) | [09_interpretasi_shap](pipeline/09_interpretasi_shap.py) |
| [Analisis pendukung Bab IV dan bootstrap](results/10_tambahan/analisis_bab_4.txt) | [10_analisis_tambahan](pipeline/10_analisis_tambahan.py) |
| [IK bootstrap metrik akhir, rata-rata skor, kestabilan ambang, SHAP merokok](results/10_tambahan/tahap_11_pendukung.json) | [11_interval_kepercayaan](pipeline/11_interval_kepercayaan.py) |
| [Uji saran faktor yang bisa diubah](backend/tests/test_saran_faktor.py) | [web/lib/rekomendasi.ts](web/lib/rekomendasi.ts) |
| [Pemetaan fitur formulir](backend/app/services/feature_mapping.py) | [Skema API](backend/app/schemas/inputs.py) |
| [Validasi dan uji paritas](backend/tests/test_backend.py) | [Layanan prediksi](backend/app/services/model_service.py) |
