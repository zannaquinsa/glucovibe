"use client";

import { bmiBand, bmiText, computeBmi } from "@/lib/bmi";
import { useSettings, useT } from "@/lib/settings";

const SCALE_MIN = 12;
const SCALE_MAX = 45;
/** Posisi (%) nilai BMI pada skala linear 12–45; nilai di luar dijepit ke ujung. */
function toPct(v: number) {
  const c = Math.min(Math.max(v, SCALE_MIN), SCALE_MAX);
  return ((c - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;
}
const TICKS = [
  { v: 12, label: "12" },
  { v: 18.5, label: "18,5" },
  { v: 25, label: "25" },
  { v: 30, label: "30" },
  { v: 45, label: "45+" },
];

export function BmiWidget({
  heightCm,
  weightKg,
}: {
  heightCm: number;
  weightKg: number;
}) {
  const t = useT();
  const { lang } = useSettings();
  const bmi = computeBmi(heightCm, weightKg);
  const band = bmiBand(bmi);
  const beyond = bmi > SCALE_MAX;
  const position = toPct(bmi);

  return (
    <div className="bmi">
      <div className="spread" style={{ alignItems: "flex-end" }}>
        <div>
          <div className="metric-label">{t("BMI otomatis", "BMI (auto)")}</div>
          <div className="bmi-value">{bmiText(bmi, lang)}</div>
        </div>
        <span
          className="badge"
          style={{ background: band.color, color: "#1f2417" }}
        >
          {t(band.label.id, band.label.en)}
        </span>
      </div>

      <div className="bmi-scale" aria-hidden>
        <span
          className={`bmi-marker${beyond ? " beyond" : ""}`}
          style={{ left: `${position}%` }}
        />
      </div>

      <div className="bmi-labels" aria-hidden>
        {TICKS.map(({ v, label }) => (
          <span key={label} style={{ left: `${toPct(v)}%` }}>
            {label}
          </span>
        ))}
      </div>

      <p className="hint">
        {t(
          beyond
            ? "BMI di atas 45 ditampilkan di ujung skala (45+). Rentang yang diterima model: 12–70."
            : "Dihitung dari tinggi dan berat badan. Skala menampilkan 12–45+; rentang yang diterima model: 12–70.",
          beyond
            ? "BMI above 45 is shown at the end of the scale (45+). Model accepts 12–70."
            : "Computed from height and weight. The scale shows 12–45+; the model accepts 12–70."
        )}
      </p>
    </div>
  );
}
