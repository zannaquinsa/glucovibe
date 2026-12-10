export const FEATURE_LABELS: Record<string, { id: string; en: string }> = {
  _AGEG5YR: { id: "Kelompok usia", en: "Age group" },
  GENHLTH: { id: "Kesehatan umum", en: "General health" },
  _BMI5: { id: "BMI", en: "BMI" },
  SEXVAR: { id: "Jenis kelamin", en: "Sex" },
  EMPLOY1: { id: "Status pekerjaan", en: "Employment" },
  INCOME3: { id: "Pendapatan", en: "Income" },
  _TOTINDA: { id: "Aktivitas fisik", en: "Physical activity" },
  EDUCA: { id: "Pendidikan", en: "Education" },
  _SMOKER3: { id: "Status merokok", en: "Smoking" },
  PHYSHLTH: { id: "Hari kesehatan fisik buruk", en: "Poor physical health days" },
};

export function featureLabel(
  feature: string,
  fallback: string,
  lang: "id" | "en"
): string {
  return FEATURE_LABELS[feature]?.[lang] ?? fallback;
}
