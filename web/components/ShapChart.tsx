"use client";

import { useSettings } from "@/lib/settings";
import { featureLabel } from "@/lib/featureLabels";
import { fmt } from "@/lib/format";
import type { ShapContribution } from "@/lib/types";

export function ShapChart({ items }: { items: ShapContribution[] }) {
  const { lang } = useSettings();
  const sorted = [...items].sort(
    (a, b) => Math.abs(b.contribution) - Math.abs(a.contribution)
  );
  const maxAbs = Math.max(
    ...sorted.map((item) => Math.abs(item.contribution)),
    0.01
  );

  return (
    <div className="shap">
      {sorted.map((item) => {
        const label = featureLabel(item.feature, item.label, lang);
        const width = (Math.abs(item.contribution) / maxAbs) * 50;
        const positive = item.contribution >= 0;
        return (
          <div className="shap-row" key={item.feature}>
            <span>{label}</span>
            <div className="shap-track">
              <span className="shap-center" />
              <span
                className={`shap-bar ${positive ? "pos" : "neg"}`}
                style={{
                  left: positive ? "50%" : `${50 - width}%`,
                  width: `${width}%`,
                }}
              />
            </div>
            <span className="shap-val">
              {item.contribution >= 0 ? "+" : "−"}
              {fmt(Math.abs(item.contribution), 2, lang)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
