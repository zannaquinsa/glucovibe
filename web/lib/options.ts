import type {
  Activity,
  Education,
  Employment,
  GeneralHealth,
  Income,
  Sex,
  Smoking,
} from "./types";

export interface Option<T extends string> {
  value: T;
  id: string;
  en: string;
}

export const SEX_OPTIONS: Option<Sex>[] = [
  { value: "Laki-laki", id: "Laki-laki", en: "Male" },
  { value: "Perempuan", id: "Perempuan", en: "Female" },
];

export const SMOKING_OPTIONS: Option<Smoking>[] = [
  { value: "Tidak pernah merokok", id: "Tidak pernah merokok", en: "Never smoked" },
  { value: "Mantan perokok", id: "Mantan perokok", en: "Former smoker" },
  { value: "Merokok kadang-kadang", id: "Merokok kadang-kadang", en: "Occasional smoker" },
  { value: "Merokok setiap hari", id: "Merokok setiap hari", en: "Daily smoker" },
];

export const ACTIVITY_OPTIONS: Option<Activity>[] = [
  { value: "Ya", id: "Ya", en: "Yes" },
  { value: "Tidak", id: "Tidak", en: "No" },
];

export const HEALTH_OPTIONS: Option<GeneralHealth>[] = [
  { value: "Sangat baik sekali", id: "Sangat baik sekali", en: "Excellent" },
  { value: "Sangat baik", id: "Sangat baik", en: "Very good" },
  { value: "Baik", id: "Baik", en: "Good" },
  { value: "Cukup", id: "Cukup", en: "Fair" },
  { value: "Buruk", id: "Buruk", en: "Poor" },
];

export const EDUCATION_OPTIONS: Option<Education>[] = [
  { value: "Tidak sekolah/TK", id: "Tidak sekolah / TK", en: "No formal schooling" },
  { value: "SD kelas 1-8", id: "SD kelas 1–8", en: "Primary school" },
  { value: "SMP/SMA kelas 9-11", id: "SMP / SMA kelas 9–11", en: "Junior–senior high, incomplete" },
  { value: "SMA/SMK/GED", id: "SMA / SMK / GED", en: "High school / GED" },
  { value: "Perguruan tinggi 1-3 thn", id: "Perguruan tinggi 1–3 tahun", en: "College 1–3 years" },
  { value: "Sarjana / kuliah >= 4 thn", id: "Sarjana / kuliah ≥4 tahun", en: "Bachelor's degree" },
];

export const EMPLOYMENT_OPTIONS: Option<Employment>[] = [
  { value: "Bekerja (upah)", id: "Bekerja (upah)", en: "Employed for wages" },
  { value: "Wiraswasta", id: "Wiraswasta", en: "Self-employed" },
  { value: "Menganggur >= 1 thn", id: "Menganggur ≥1 tahun", en: "Out of work ≥1 year" },
  { value: "Menganggur < 1 thn", id: "Menganggur <1 tahun", en: "Out of work <1 year" },
  { value: "Ibu rumah tangga", id: "Ibu rumah tangga", en: "Homemaker" },
  { value: "Pelajar", id: "Pelajar", en: "Student" },
  { value: "Pensiun", id: "Pensiun", en: "Retired" },
  { value: "Tidak dapat bekerja", id: "Tidak dapat bekerja", en: "Unable to work" },
];

export interface IncomeOption extends Option<Income> {
  min: number;
  max: number | null;
}

export const INCOME_OPTIONS: IncomeOption[] = [
  { value: "<10k USD", id: "< $10 ribu", en: "< $10k", min: 0, max: 10_000 },
  { value: "10k-<15k USD", id: "$10–15 ribu", en: "$10k–15k", min: 10_000, max: 15_000 },
  { value: "15k-<20k USD", id: "$15–20 ribu", en: "$15k–20k", min: 15_000, max: 20_000 },
  { value: "20k-<25k USD", id: "$20–25 ribu", en: "$20k–25k", min: 20_000, max: 25_000 },
  { value: "25k-<35k USD", id: "$25–35 ribu", en: "$25k–35k", min: 25_000, max: 35_000 },
  { value: "35k-<50k USD", id: "$35–50 ribu", en: "$35k–50k", min: 35_000, max: 50_000 },
  { value: "50k-<75k USD", id: "$50–75 ribu", en: "$50k–75k", min: 50_000, max: 75_000 },
  { value: "75k-<100k USD", id: "$75–100 ribu", en: "$75k–100k", min: 75_000, max: 100_000 },
  { value: "100k-<150k USD", id: "$100–150 ribu", en: "$100k–150k", min: 100_000, max: 150_000 },
  { value: "150k-<200k USD", id: "$150–200 ribu", en: "$150k–200k", min: 150_000, max: 200_000 },
  { value: ">=200k USD", id: "≥ $200 ribu", en: "≥ $200k", min: 200_000, max: null },
];
