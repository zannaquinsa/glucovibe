import type { Lang } from "./types";

export const DRAFT_BADGE = {
  id: "Draf, perlu ditinjau dokter",
  en: "Draft, needs clinician review",
};

export const RECOMMENDATIONS = {
  above: {
    title: {
      id: "Rekomendasi tindak lanjut: hasil di atas ambang",
      en: "Follow-up: result above threshold",
    },
    items: {
      id: [
        "Lakukan pemeriksaan gula darah puasa dan/atau HbA1c untuk konfirmasi.",
        "Konsultasikan hasil ini dengan dokter atau tenaga kesehatan.",
        "Bawa ringkasan hasil ini saat berkonsultasi agar riwayatnya jelas.",
      ],
      en: [
        "Take a fasting plasma glucose and/or HbA1c test to confirm.",
        "Discuss this result with a doctor or health worker.",
        "Bring this summary to the consultation so the context is clear.",
      ],
    },
  },
  below: {
    title: {
      id: "Rekomendasi tindak lanjut: hasil di bawah ambang",
      en: "Follow-up: result below threshold",
    },
    items: {
      id: [
        "Pertahankan pola makan seimbang dan aktivitas fisik teratur.",
        "Lakukan skrining berkala sesuai anjuran tenaga kesehatan.",
        "Pantau berat badan, lingkar perut, dan tekanan darah secara berkala.",
      ],
      en: [
        "Keep a balanced diet and regular physical activity.",
        "Get periodic screening as advised by a health worker.",
        "Monitor weight, waist circumference, and blood pressure regularly.",
      ],
    },
  },
} as const;

export const MODIFIABLE: Record<
  string,
  { label: { id: string; en: string }; advice: { id: string; en: string } }
> = {
  _BMI5: {
    label: { id: "BMI", en: "BMI" },
    advice: {
      id: "Jaga berat badan pada rentang sehat melalui pola makan seimbang dan aktivitas fisik.",
      en: "Keep weight in a healthy range through balanced meals and physical activity.",
    },
  },
  _TOTINDA: {
    label: { id: "Aktivitas fisik", en: "Physical activity" },
    advice: {
      id: "Tingkatkan aktivitas ringan hingga sedang secara bertahap dan teratur.",
      en: "Increase light-to-moderate activity gradually and consistently.",
    },
  },
  _SMOKER3: {
    label: { id: "Status merokok", en: "Smoking status" },
    advice: {
      id: "Pertimbangkan berhenti merokok dan cari dukungan layanan berhenti merokok.",
      en: "Consider quitting smoking and seek support from a cessation service.",
    },
  },
};

export const MUTABLE_FEATURES = ["_BMI5", "_TOTINDA", "_SMOKER3"] as const;

export function text(value: { id: string; en: string }, lang: Lang): string {
  return lang === "id" ? value.id : value.en;
}
