import type { Currency, Lang } from "./types";

/**
 * Kurs ilustratif untuk tampilan saja. Model tetap memakai kategori USD
 * dari BRFSS; angka ini tidak dipakai dalam prediksi.
 */
export const USD_TO: Record<Currency, number> = {
  USD: 1,
  IDR: 16_300,
  CNY: 7.12,
};

export const CURRENCY_LABEL: Record<Currency, string> = {
  IDR: "Rupiah (IDR)",
  USD: "Dolar AS (USD)",
  CNY: "Yuan (CNY)",
};

function locale(lang: Lang): string {
  return lang === "id" ? "id-ID" : "en-US";
}

export function formatMoney(
  usd: number,
  currency: Currency,
  lang: Lang,
  compact = true
): string {
  const value = usd * USD_TO[currency];
  return new Intl.NumberFormat(locale(lang), {
    style: "currency",
    currency,
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 0,
  }).format(value);
}

export function incomeHint(
  min: number,
  max: number | null,
  currency: Currency,
  lang: Lang
): string {
  if (currency === "USD") {
    return max === null
      ? `≥ ${formatMoney(min, currency, lang)} / ${lang === "id" ? "tahun" : "year"}`
      : `${formatMoney(min, currency, lang)} – ${formatMoney(max, currency, lang)} / ${
          lang === "id" ? "tahun" : "year"
        }`;
  }
  const suffix = lang === "id" ? "tahun" : "year";
  if (max === null) {
    return `≈ ${formatMoney(min, currency, lang)} / ${suffix}`;
  }
  return `≈ ${formatMoney(min, currency, lang)} – ${formatMoney(
    max,
    currency,
    lang
  )} / ${suffix}`;
}
