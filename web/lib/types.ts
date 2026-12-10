export type Sex = "Laki-laki" | "Perempuan";
export type Smoking =
  | "Merokok setiap hari"
  | "Merokok kadang-kadang"
  | "Mantan perokok"
  | "Tidak pernah merokok";
export type Activity = "Ya" | "Tidak";
export type GeneralHealth =
  | "Sangat baik sekali"
  | "Sangat baik"
  | "Baik"
  | "Cukup"
  | "Buruk";
export type Education =
  | "Tidak sekolah/TK"
  | "SD kelas 1-8"
  | "SMP/SMA kelas 9-11"
  | "SMA/SMK/GED"
  | "Perguruan tinggi 1-3 thn"
  | "Sarjana / kuliah >= 4 thn";
export type Employment =
  | "Bekerja (upah)"
  | "Wiraswasta"
  | "Menganggur >= 1 thn"
  | "Menganggur < 1 thn"
  | "Ibu rumah tangga"
  | "Pelajar"
  | "Pensiun"
  | "Tidak dapat bekerja";
export type Income =
  | "<10k USD"
  | "10k-<15k USD"
  | "15k-<20k USD"
  | "20k-<25k USD"
  | "25k-<35k USD"
  | "35k-<50k USD"
  | "50k-<75k USD"
  | "75k-<100k USD"
  | "100k-<150k USD"
  | "150k-<200k USD"
  | ">=200k USD";

export interface PredictRequest {
  jenis_kelamin: Sex;
  umur: number;
  tinggi_cm: number;
  berat_kg: number;
  status_merokok: Smoking;
  aktivitas_fisik: Activity;
  kesehatan_umum: GeneralHealth;
  hari_kesehatan_fisik_tidak_baik: number;
  pendidikan: Education;
  pekerjaan: Employment;
  pendapatan: Income;
}

export interface ShapContribution {
  feature: string;
  label: string;
  contribution: number;
}

export interface PredictResponse {
  category: "di atas ambang" | "di bawah ambang";
  threshold: number;
  shap_base_value: number;
  shap_contributions: ShapContribution[];
  disclaimer: string;
}

export type Lang = "id" | "en";
export type Currency = "IDR" | "USD" | "CNY";
export type Theme = "light" | "dark" | "system";
