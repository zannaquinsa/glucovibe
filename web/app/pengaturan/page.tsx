"use client";

import { PageHeader } from "@/components/PageHeader";
import { CURRENCY_LABEL, incomeHint } from "@/lib/currency";
import { useSettings, useT } from "@/lib/settings";
import type { Currency, Lang, Theme } from "@/lib/types";

export default function SettingsPage() {
  const t = useT();
  const { lang, currency, theme, setLang, setCurrency, setTheme, reset } =
    useSettings();

  const languages: { value: Lang; label: string }[] = [
    { value: "id", label: "Bahasa Indonesia" },
    { value: "en", label: "English" },
  ];

  const currencies: Currency[] = ["IDR", "USD", "CNY"];
  const themes: { value: Theme; id: string; en: string }[] = [
    { value: "light", id: "Terang", en: "Light" },
    { value: "dark", id: "Gelap", en: "Dark" },
    { value: "system", id: "Ikuti sistem", en: "System" },
  ];

  return (
    <div className="stack" style={{ gap: 22 }}>
      <PageHeader
        title={t("Pengaturan", "Settings")}
        subtitle={t(
          "Preferensi tampilan disimpan di peramban ini saja.",
          "Display preferences are stored in this browser only."
        )}
      />

      <section className="card">
        <h3 className="section-title">{t("Bahasa", "Language")}</h3>
        <div className="segmented">
          {languages.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`segment${lang === item.value ? " active" : ""}`}
              aria-pressed={lang === item.value}
              onClick={() => setLang(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="hint" style={{ marginTop: 10 }}>
          {t(
            "Mengubah label antarmuka dan format angka.",
            "Changes interface labels and number formatting."
          )}
        </p>
      </section>

      <section className="card">
        <h3 className="section-title">{t("Tampilan mata uang", "Currency display")}</h3>
        <div className="segmented">
          {currencies.map((item) => (
            <button
              key={item}
              type="button"
              className={`segment${currency === item ? " active" : ""}`}
              aria-pressed={currency === item}
              onClick={() => setCurrency(item)}
            >
              {CURRENCY_LABEL[item]}
            </button>
          ))}
        </div>
        <p className="hint" style={{ marginTop: 10 }}>
          {t(
            "Hanya memengaruhi keterangan rentang pendapatan. Model tetap memakai kategori USD dari BRFSS.",
            "Only affects the income range hint. The model still uses BRFSS USD categories."
          )}
        </p>
        <div className="alert alert-info" style={{ marginTop: 14 }}>
          <span className="small">
            {t("Contoh", "Example")}: {incomeHint(50_000, 75_000, currency, lang)}
          </span>
        </div>
        <p className="hint" style={{ marginTop: 10 }}>
          {t(
            "Kurs ilustratif: 1 USD = Rp 16.300 = CNY 7,12. Bukan acuan resmi dan tidak dipakai dalam prediksi.",
            "Illustrative rates: 1 USD = IDR 16,300 = CNY 7.12. Not an official reference and not used in prediction."
          )}
        </p>
      </section>

      <section className="card">
        <h3 className="section-title">{t("Mode tampilan", "Theme")}</h3>
        <div className="segmented">
          {themes.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`segment${theme === item.value ? " active" : ""}`}
              aria-pressed={theme === item.value}
              onClick={() => setTheme(item.value)}
            >
              {t(item.id, item.en)}
            </button>
          ))}
        </div>
        <p className="hint" style={{ marginTop: 10 }}>
          {t(
            "Mode gelap mengikuti preferensi sistem jika memilih “Ikuti sistem”.",
            "Dark mode follows your system preference when “System” is selected."
          )}
        </p>
      </section>

      <section className="card">
        <h3 className="section-title">{t("Data dan privasi", "Data and privacy")}</h3>
        <ul className="list">
          <li>
            {t(
              "Data penilaian (umur, BMI, dan lainnya) tidak disimpan sama sekali.",
              "Assessment data (age, BMI, and others) is never stored."
            )}
          </li>
          <li>
            {t(
              "Yang disimpan di localStorage hanya bahasa, mata uang, dan tema.",
              "Only language, currency, and theme are stored in localStorage."
            )}
          </li>
          <li>
            {t(
              "Pengingat .ics dibuat di perangkat Anda dan tidak diunggah.",
              "The .ics reminder is generated on your device and is not uploaded."
            )}
          </li>
        </ul>
        <button type="button" className="btn btn-danger" onClick={reset} style={{ marginTop: 14 }}>
          {t("Kembalikan pengaturan awal", "Reset settings")}
        </button>
      </section>
    </div>
  );
}
