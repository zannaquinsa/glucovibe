"use client";

import { Accordion } from "@/components/Accordion";
import { Disclaimer } from "@/components/Disclaimer";
import { PageHeader } from "@/components/PageHeader";
import { MODEL } from "@/lib/config";
import { fmt } from "@/lib/format";
import { useSettings, useT } from "@/lib/settings";

export default function AboutModelPage() {
  const t = useT();
  const { lang } = useSettings();
  const locale = lang === "id" ? "id-ID" : "en-US";

  const n = MODEL.nData.toLocaleString(locale);
  const positives = MODEL.nPositive.toLocaleString(locale);
  const testRows = MODEL.testRows.toLocaleString(locale);

  const metrics = [
    { label: "ROC-AUC", value: fmt(MODEL.rocAuc, 4, lang) },
    { label: "PR-AUC", value: fmt(MODEL.prAuc, 4, lang) },
    { label: t("Recall", "Recall"), value: fmt(MODEL.recall, 4, lang) },
    { label: t("Precision", "Precision"), value: fmt(MODEL.precision, 4, lang) },
    { label: t("Accuracy", "Accuracy"), value: fmt(MODEL.accuracy, 4, lang) },
    { label: "F1", value: fmt(MODEL.f1, 4, lang) },
  ];

  const faq = [
    {
      q: t("Apakah ini diagnosis?", "Is this a diagnosis?"),
      a: t(
        "Bukan. Keluaran model hanya kategori risiko terhadap ambang operasional. Diagnosis tetap memerlukan pemeriksaan oleh tenaga kesehatan.",
        "No. The model only gives a risk category relative to an operating threshold. A diagnosis still requires a health professional."
      ),
    },
    {
      q: t(
        "Mengapa tidak ada persentase risiko?",
        "Why is there no risk percentage?"
      ),
      a: t(
        "Model dilatih dengan scale_pos_weight sehingga probabilitasnya belum terkalibrasi. Menampilkan persentase akan menyesatkan, jadi yang ditampilkan adalah kategori terhadap ambang.",
        "The model was trained with scale_pos_weight, so its probabilities are not calibrated. Showing a percentage would be misleading, so the app shows a category against the threshold."
      ),
    },
    {
      q: t("Apa arti SHAP di halaman hasil?", "What does SHAP mean on the result page?"),
      a: t(
        "SHAP menunjukkan kontribusi tiap variabel terhadap skor model dalam satuan log-odds. Nilai positif menaikkan skor, nilai negatif menurunkannya. Ini asosiasi dalam model, bukan hubungan sebab-akibat. Misalnya, status merokok aktif dapat memperoleh kontribusi negatif; hal ini tidak berarti merokok menurunkan risiko diabetes.",
        "SHAP shows each variable's contribution to the model score in log-odds. Positive values raise the score; negative values lower it. This is an association inside the model, not causation. For example, current smoking can receive a negative contribution; this does not mean smoking lowers diabetes risk."
      ),
    },
    {
      q: t("Apakah data saya disimpan?", "Is my data stored?"),
      a: t(
        "Tidak. Data penilaian hanya berada di memori peramban dan hilang saat halaman dimuat ulang. Pengaturan tampilan disimpan di localStorage, tanpa data kesehatan.",
        "No. Assessment data stays in browser memory and is cleared on reload. Display settings are kept in localStorage, without any health data."
      ),
    },
    {
      q: t(
        "Bisakah dipakai untuk populasi Indonesia?",
        "Can it be used for the Indonesian population?"
      ),
      a: t(
        "Belum. Model dilatih dan diuji pada responden BRFSS di Amerika Serikat dan belum divalidasi eksternal di Indonesia. Hasilnya hanya untuk identifikasi awal dan pembelajaran.",
        "Not yet. The model was trained and tested on BRFSS respondents in the United States and has not been externally validated in Indonesia. It is for early identification and learning only."
      ),
    },
  ];

  return (
    <div className="stack" style={{ gap: 22 }}>
      <PageHeader
        title={t("Tentang model", "About model")}
        subtitle={t(
          "Sumber data, kinerja, cara membaca hasil, dan keterbatasan.",
          "Data source, performance, how to read the result, and limitations."
        )}
      />

      <section className="grid grid-2">
        <article className="card">
          <h3 className="section-title">{t("Sumber data", "Data source")}</h3>
          <p className="muted small" style={{ marginBottom: 12 }}>
            {t(
              "Behavioral Risk Factor Surveillance System (BRFSS) 2021–2024, Centers for Disease Control and Prevention (CDC).",
              "Behavioral Risk Factor Surveillance System (BRFSS) 2021–2024, Centers for Disease Control and Prevention (CDC)."
            )}
          </p>
          <div className="grid grid-2">
            <div className="stat">
              <span className="metric-label">{t("Observasi final", "Final observations")}</span>
              <b>{n}</b>
            </div>
            <div className="stat">
              <span className="metric-label">{t("Diabetes terdiagnosis", "Diagnosed diabetes")}</span>
              <b>{positives}</b>
              <span className="hint">
                {MODEL.prevalence.toLocaleString(locale, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
                %
              </span>
            </div>
          </div>
          <p className="hint" style={{ marginTop: 12 }}>
            {t(
              "Sepuluh prediktor non-laboratorium: jenis kelamin, usia, BMI, merokok, aktivitas fisik, kesehatan umum, hari kesehatan fisik buruk, pendidikan, pekerjaan, dan pendapatan.",
              "Ten non-laboratory predictors: sex, age, BMI, smoking, physical activity, general health, poor physical health days, education, employment, and income."
            )}
          </p>
        </article>

        <article className="card">
          <h3 className="section-title">{t("Kinerja pada data uji", "Test performance")}</h3>
          <p className="muted small" style={{ marginBottom: 12 }}>
            {testRows} {t("observasi uji", "test observations")} ·{" "}
            {t("ambang", "threshold")} {fmt(MODEL.threshold, 4, lang)}
          </p>
          <div className="grid grid-3">
            {metrics.map((metric) => (
              <div className="stat" key={metric.label}>
                <span className="metric-label">{metric.label}</span>
                <b>{metric.value}</b>
              </div>
            ))}
          </div>
          <p className="hint" style={{ marginTop: 12 }}>
            {t(
              `Pada ambang ini, model menangkap ${MODEL.detectedTest.toLocaleString(locale)} dari ${MODEL.positivesTest.toLocaleString(locale)} kasus diabetes di data uji dan menghasilkan ${MODEL.falsePositive.toLocaleString(locale)} peringatan berlebih.`,
              `At this threshold, the model catches ${MODEL.detectedTest.toLocaleString(locale)} of ${MODEL.positivesTest.toLocaleString(locale)} diabetes cases in the test set and produces ${MODEL.falsePositive.toLocaleString(locale)} false positives.`
            )}
          </p>
        </article>
      </section>

      <section className="grid grid-2">
        <article className="card">
          <h3 className="section-title">{t("Cara membaca hasil", "How to read the result")}</h3>
          <ul className="list">
            <li>
              {t(
                "Kategori menunjukkan posisi skor terhadap ambang, bukan peluang absolut.",
                "The category shows where the score sits relative to the threshold, not an absolute probability."
              )}
            </li>
            <li>
              {t(
                "Nilai SHAP dihitung pada skala log-odds, sehingga tanda dan besarnya menunjukkan arah serta kekuatan kontribusi.",
                "SHAP values are on the log-odds scale, so their sign and size show direction and strength."
              )}
            </li>
            <li>
              {t(
                "Ambang dipilih dari validasi silang pada data latih, bukan dari data uji.",
                "The threshold was chosen from cross-validation on training data, not from the test set."
              )}
            </li>
          </ul>
        </article>

        <article className="card">
          <h3 className="section-title">{t("Keterbatasan", "Limitations")}</h3>
          <ul className="list">
            <li>
              {t(
                "Target berasal dari laporan responden, bukan pemeriksaan laboratorium.",
                "The target is self-reported, not laboratory-confirmed."
              )}
            </li>
            <li>
              {t(
                "Model dilatih untuk mengenali responden yang sudah melaporkan diagnosis diabetes. Kemampuannya menemukan diabetes yang belum terdiagnosis belum diuji.",
                "The model was trained to recognize respondents who already reported a diabetes diagnosis. Its ability to find undiagnosed diabetes has not been tested."
              )}
            </li>
            <li>
              {t(
                "Probabilitas belum terkalibrasi karena pembobotan kelas.",
                "Probabilities are not calibrated because of class weighting."
              )}
            </li>
            <li>
              {t(
                "Data berasal dari populasi Amerika Serikat, belum divalidasi di Indonesia.",
                "The data comes from the United States population and is not validated in Indonesia."
              )}
            </li>
            <li>
              {t(
                "Tidak ada validasi eksternal maupun data klinis longitudinal.",
                "There is no external validation or longitudinal clinical data."
              )}
            </li>
          </ul>
        </article>
      </section>

      <section>
        <h2 className="section-title">{t("Pertanyaan umum", "Frequently asked questions")}</h2>
        <Accordion items={faq} />
      </section>

      <Disclaimer />
    </div>
  );
}
