import type { Lang } from "./types";

export interface BmiBand {
  key: "under" | "normal" | "over" | "obese";
  label: { id: string; en: string };
  color: string;
}

export function computeBmi(heightCm: number, weightKg: number): number {
  if (!heightCm || !weightKg) return 0;
  const meters = heightCm / 100;
  return weightKg / (meters * meters);
}

export function bmiBand(bmi: number): BmiBand {
  if (bmi < 18.5) {
    return {
      key: "under",
      label: { id: "Kurang berat badan", en: "Underweight" },
      color: "var(--pink)",
    };
  }
  if (bmi < 25) {
    return {
      key: "normal",
      label: { id: "Normal", en: "Normal" },
      color: "var(--olive)",
    };
  }
  if (bmi < 30) {
    return {
      key: "over",
      label: { id: "Berat badan lebih", en: "Overweight" },
      color: "var(--peach)",
    };
  }
  return {
    key: "obese",
    label: { id: "Obesitas", en: "Obese" },
    color: "var(--coral)",
  };
}

export function bmiText(bmi: number, lang: Lang): string {
  return bmi.toLocaleString(lang === "id" ? "id-ID" : "en-US", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}
