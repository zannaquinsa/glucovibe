import type { Lang } from "./types";

export function fmt(value: number, digits: number, lang: Lang): string {
  return value.toLocaleString(lang === "id" ? "id-ID" : "en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}
