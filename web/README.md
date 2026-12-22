# GlucoVibe

Antarmuka GlucoVibe menggunakan Next.js. Formulir pada halaman `/cek-risiko` mengirim data ke `/api/predict`. Next.js meneruskan permintaan tersebut ke layanan FastAPI untuk memperoleh hasil klasifikasi dan nilai SHAP.

## Menjalankan aplikasi di komputer lokal

Buka dua terminal di direktori `GlucoVibe-Ujian`. Jalankan FastAPI di terminal pertama.

```bash
cd backend
python3 -m pip install -r requirements-dev.txt
python3 -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Status layanan dapat diperiksa di <http://127.0.0.1:8000/health>. Untuk menjalankan pengujian dari direktori `backend`, gunakan `python3 -m pytest -q`.

Jalankan Next.js di terminal kedua.

```bash
cd web
npm install
npm run dev
```

Buka <http://localhost:3001>. Secara bawaan, Next.js mengakses FastAPI di `http://127.0.0.1:8000`. Jika layanan menggunakan alamat lain, atur `API_URL` saat menjalankan Next.js, misalnya `API_URL=http://127.0.0.1:9000 npm run dev`.

## Pengolahan isian formulir

[Pemetaan fitur](../backend/app/services/feature_mapping.py) mengubah isian formulir menjadi sepuluh prediktor. Pilihan mata uang hanya mengubah tampilan pendapatan. Model tetap menggunakan kategori pendapatan BRFSS dalam dolar AS.

Halaman `/hasil` menampilkan kategori berdasarkan ambang 0,628371 dan kontribusi prediktor terhadap skor model. Hasil tersimpan sementara di memori aplikasi dan hilang saat halaman dimuat ulang. Pengaturan bahasa, mata uang, dan tema disimpan di `localStorage`.
