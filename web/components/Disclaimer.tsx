"use client";

import Link from "next/link";
import { useT } from "@/lib/settings";
import { AlertIcon } from "./Icons";

export function Disclaimer({ compact = false }: { compact?: boolean }) {
  const t = useT();
  if (compact) {
    return (
      <div className="alert alert-warn">
        <AlertIcon />
        <div>
          <strong>
            {t(
              "Bukan alat diagnosis medis dan tidak menggantikan pemeriksaan tenaga kesehatan.",
              "Not a medical diagnostic tool and does not replace a health check."
            )}
          </strong>
          <p style={{ marginTop: 4 }}>
            {t("Sumber data dan keterbatasan model dijelaskan di ", "Data source and model limitations are explained on ")}
            <Link href="/tentang-model" className="alert-link">
              {t("Tentang model", "About model")}
            </Link>
            .
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="alert alert-warn">
      <AlertIcon />
      <div>
        <strong>
          {t(
            "Ini bukan alat diagnosis medis dan tidak menggantikan pemeriksaan tenaga kesehatan.",
            "This is not a medical diagnostic tool and does not replace a health check."
          )}
        </strong>
        <p style={{ marginTop: 4 }}>
          {t(
            "Model dilatih dari data survei Amerika Serikat (BRFSS 2021–2024), belum divalidasi pada populasi Indonesia.",
            "The model was trained on United States survey data (BRFSS 2021–2024) and has not been validated on the Indonesian population."
          )}
        </p>
      </div>
    </div>
  );
}
