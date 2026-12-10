"use client";

import { fmt } from "@/lib/format";
import { useSettings, useT } from "@/lib/settings";

export function ThresholdScale({
  value,
  threshold,
}: {
  value: number;
  threshold: number;
}) {
  const t = useT();
  const { lang } = useSettings();
  const lo = Math.min(value, threshold) - 1;
  const hi = Math.max(value, threshold) + 1;
  const span = hi - lo || 1;
  const valuePct = ((value - lo) / span) * 100;
  const thresholdPct = ((threshold - lo) / span) * 100;

  return (
    <div className="scale">
      <div className="scale-track" aria-hidden>
        <span
          className="scale-threshold"
          style={{ left: `${thresholdPct}%` }}
          title={t("Ambang operasional", "Operating threshold")}
        />
        <span className="scale-marker" style={{ left: `${valuePct}%` }} />
      </div>
      <div className="scale-labels">
        <span>{t("Di bawah ambang", "Below threshold")}</span>
        <span>
          {t("Ambang", "Threshold")} {fmt(threshold, 2, lang)}
        </span>
        <span>{t("Di atas ambang", "Above threshold")}</span>
      </div>
      <p className="hint" style={{ marginTop: 10 }}>
        {t(
          "Posisi skor model (log-odds) terhadap ambang operasional. Bukan probabilitas.",
          "Model score (log-odds) relative to the operating threshold. Not a probability."
        )}
      </p>
    </div>
  );
}
