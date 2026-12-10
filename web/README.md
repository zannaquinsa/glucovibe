# GlucoVibe — Web (localhost)

Aplikasi web untuk identifikasi awal status diabetes dari karakteristik
non-laboratorium. Frontend ini memakai backend FastAPI yang sudah ada di
folder `../backend` (model XGBoost + SHAP). Data penilaian **tidak disimpan**.

## Menjalankan

Butuh dua proses: backend dan web.

### 1. Backend (port 8000)

```bash
cd ../backend
python3 -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Cek: <http://127.0.0.1:8000/health>

### 2. Web (port 3001)

```bash
cd web
npm install
npm run dev        # mode pengembangan
# atau
npm run build && npm run start
```

Buka <http://localhost:3001>.

Aplikasi memanggil `/api/predict` di server Next, lalu diteruskan ke
`API_URL` (default `http://127.0.0.1:8000`). Jika backend berjalan di
alamat lain:

```bash
API_URL=http://127.0.0.1:9000 npm run dev
```

## Halaman

| Route | Isi |
|---|---|
| `/` | Beranda: tagline, dua CTA, cara kerja, disclaimer |
| `/cek-risiko` | Form 3 langkah + widget BMI + validasi + kurs pendapatan |
| `/hasil` | Banner kategori, 4 kartu, grafik SHAP, skala ambang, rekomendasi draf |
| `/tindak-lanjut` | Pengingat `.ics`, cari fasilitas, info pemeriksaan, tips |
| `/tentang-model` | Sumber data, kinerja, cara membaca, keterbatasan, FAQ |
| `/pengaturan` | Bahasa (ID/EN), mata uang (IDR/USD/CNY), tema |

Alur: Beranda → Cek risiko → Hasil → Tindak lanjut.

## Catatan

- **Tidak ada data kesehatan yang disimpan.** Hasil hanya di memori React;
  muat ulang halaman akan menghapusnya. Pengaturan (bahasa, mata uang, tema)
  disimpan di `localStorage`.
- **Mata uang hanya untuk tampilan.** Model tetap memakai kategori USD BRFSS.
  Kurs ilustratif: 1 USD = Rp 16.300 = CNY 7,12.
- **Tanpa persentase risiko.** Model dilatih dengan `scale_pos_weight` sehingga
  probabilitas belum terkalibrasi; yang ditampilkan adalah kategori terhadap
  ambang 0,628371.
- Web lama di `../frontend` tidak diubah dan tetap bisa dijalankan di port 3000.
- Sebelum deployment, periksa kembali `API_URL`, CORS backend, dan versi
  dependensi.
