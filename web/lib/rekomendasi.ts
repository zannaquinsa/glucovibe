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
        "Jika Anda sudah pernah didiagnosis diabetes, lanjutkan pemantauan rutin bersama tenaga kesehatan.",
      ],
      en: [
        "Take a fasting plasma glucose and/or HbA1c test to confirm.",
        "Discuss this result with a doctor or health worker.",
        "Bring this summary to the consultation so the context is clear.",
        "If you have already been diagnosed with diabetes, continue routine monitoring with your health worker.",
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

type Text = { id: string; en: string };

export const MODIFIABLE_LABEL: Record<string, Text> = {
  _BMI5: { id: "BMI", en: "BMI" },
  _TOTINDA: { id: "Aktivitas fisik", en: "Physical activity" },
  _SMOKER3: { id: "Status merokok", en: "Smoking status" },
};

const ADVICE: Record<string, Text> = {
  bmi: {
    id: "BMI Anda 25 atau lebih. Jaga berat badan pada rentang sehat melalui pola makan seimbang dan aktivitas fisik.",
    en: "Your BMI is 25 or higher. Keep weight in a healthy range through balanced meals and physical activity.",
  },
  activity: {
    id: "Anda belum melakukan aktivitas fisik di luar pekerjaan. Tingkatkan aktivitas ringan hingga sedang secara bertahap dan teratur.",
    en: "You reported no physical activity outside work. Increase light-to-moderate activity gradually and consistently.",
  },
  smokingActive: {
    id: "Anda masih merokok. Pertimbangkan berhenti merokok dan cari dukungan layanan berhenti merokok.",
    en: "You currently smoke. Consider quitting and seek support from a cessation service.",
  },
  smokingFormer: {
    id: "Anda sudah berhenti merokok. Pertahankan agar tidak merokok kembali.",
    en: "You have quit smoking. Keep it that way.",
  },
};

export interface FactorAdvice {
  feature: "_BMI5" | "_TOTINDA" | "_SMOKER3";
  kind: "ubah" | "pertahankan";
  advice: Text;
  /** Kontribusi SHAP hanya sebagai informasi; tidak menentukan saran. */
  contribution: number | null;
}

/**
 * Saran faktor yang dapat diubah ditentukan dari jawaban pengguna dan anjuran kesehatan umum,
 * bukan dari tanda kontribusi SHAP. Kontribusi SHAP status merokok cenderung positif untuk
 * responden yang tidak pernah merokok dan negatif untuk perokok aktif (asosiasi dalam data BRFSS),
 * sehingga tanda SHAP tidak boleh dipakai untuk memilih saran.
 */
export function modifiableAdvice(
  input: { tinggi_cm: number; berat_kg: number; aktivitas_fisik: string; status_merokok: string },
  contributions: { feature: string; contribution: number }[]
): FactorAdvice[] {
  const shap = (f: string) => contributions.find((c) => c.feature === f)?.contribution ?? null;
  const out: FactorAdvice[] = [];
  const m = input.tinggi_cm / 100;
  const bmi = m > 0 ? input.berat_kg / (m * m) : 0;
  if (bmi >= 25) out.push({ feature: "_BMI5", kind: "ubah", advice: ADVICE.bmi, contribution: shap("_BMI5") });
  if (input.aktivitas_fisik === "Tidak")
    out.push({ feature: "_TOTINDA", kind: "ubah", advice: ADVICE.activity, contribution: shap("_TOTINDA") });
  if (input.status_merokok === "Merokok setiap hari" || input.status_merokok === "Merokok kadang-kadang")
    out.push({ feature: "_SMOKER3", kind: "ubah", advice: ADVICE.smokingActive, contribution: shap("_SMOKER3") });
  else if (input.status_merokok === "Mantan perokok")
    out.push({ feature: "_SMOKER3", kind: "pertahankan", advice: ADVICE.smokingFormer, contribution: shap("_SMOKER3") });
  return out;
}

export function text(value: { id: string; en: string }, lang: Lang): string {
  return lang === "id" ? value.id : value.en;
}
