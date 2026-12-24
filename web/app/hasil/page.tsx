"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Disclaimer } from "@/components/Disclaimer";
import {
  AlertIcon,
  ArrowRightIcon,
  CheckIcon,
  DownloadIcon,
  RefreshIcon,
} from "@/components/Icons";
import { PageHeader } from "@/components/PageHeader";
import { ShapChart } from "@/components/ShapChart";
import { ThresholdScale } from "@/components/ThresholdScale";
import { useAssessment } from "@/lib/assessment";
import { bmiBand, bmiText, computeBmi } from "@/lib/bmi";
import { APP_NAME, MODEL } from "@/lib/config";
import { featureLabel } from "@/lib/featureLabels";
import { fmt } from "@/lib/format";
import {
  ACTIVITY_OPTIONS,
  EDUCATION_OPTIONS,
  EMPLOYMENT_OPTIONS,
  HEALTH_OPTIONS,
  INCOME_OPTIONS,
  SEX_OPTIONS,
  SMOKING_OPTIONS,
  type Option,
} from "@/lib/options";
import {
  DRAFT_BADGE,
  MODIFIABLE_LABEL,
  RECOMMENDATIONS,
  modifiableAdvice,
  text,
} from "@/lib/rekomendasi";
import { useSettings, useT } from "@/lib/settings";

export default function ResultPage() {
  const t = useT();
  const { lang } = useSettings();
  const router = useRouter();
  const { result, lastRequest, reset } = useAssessment();

  if (!result) {
    return (
      <div className="stack" style={{ gap: 22 }}>
        <PageHeader
          title={t("Hasil", "Result")}
          subtitle={t(
            "Belum ada hasil pada sesi ini.",
            "There is no result in this session yet."
          )}
        />
        <div className="card">
          <h2 className="section-title">{t("Mulai dari cek risiko", "Start with a risk check")}</h2>
          <p className="muted" style={{ marginBottom: 16 }}>
            {t(
              "Hasil hanya disimpan di memori peramban. Setelah halaman dimuat ulang, hasil lama hilang dan perlu diisi kembali.",
              "Results are kept in browser memory only. After a reload, the previous result is gone and must be entered again."
            )}
          </p>
          <Link href="/cek-risiko" className="btn btn-primary">
            {t("Isi formulir", "Open the form")}
            <ArrowRightIcon size={16} />
          </Link>
        </div>
      </div>
    );
  }

  const above = result.category === "di atas ambang";
  const total =
    result.shap_base_value +
    result.shap_contributions.reduce((sum, item) => sum + item.contribution, 0);

  const sorted = [...result.shap_contributions].sort(
    (a, b) => Math.abs(b.contribution) - Math.abs(a.contribution)
  );
  const top = sorted[0];
  const raising = result.shap_contributions.filter(
    (item) => item.contribution > 0
  ).length;
  const lowering = result.shap_contributions.filter(
    (item) => item.contribution < 0
  ).length;

  // Ambang log-odds dihitung dari ambang yang dikirim backend agar selalu sama dengan dasar kategori.
  const thresholdLogOdds = Math.log(result.threshold / (1 - result.threshold));

  // Saran ditentukan oleh jawaban pengguna, bukan oleh tanda kontribusi SHAP.
  const modifiable = lastRequest
    ? modifiableAdvice(lastRequest, result.shap_contributions)
    : [];

  const recommendation = above
    ? RECOMMENDATIONS.above
    : RECOMMENDATIONS.below;

  const today = new Date().toLocaleDateString(
    lang === "id" ? "id-ID" : "en-US",
    { day: "numeric", month: "long", year: "numeric" }
  );

  function optionLabel<T extends string>(options: Option<T>[], value: T): string {
    const found = options.find((item) => item.value === value);
    return found ? found[lang] : value;
  }

  const inputRows: [string, string][] = lastRequest
    ? (() => {
        const bmi = computeBmi(lastRequest.tinggi_cm, lastRequest.berat_kg);
        return [
          [t("Jenis kelamin", "Sex"), optionLabel(SEX_OPTIONS, lastRequest.jenis_kelamin)],
          [t("Umur", "Age"), `${lastRequest.umur} ${t("tahun", "years")}`],
          [
            t("Tinggi / berat badan", "Height / weight"),
            `${lastRequest.tinggi_cm} cm / ${lastRequest.berat_kg} kg`,
          ],
          ["BMI", `${bmiText(bmi, lang)} (${bmiBand(bmi).label[lang]})`],
          [t("Status merokok", "Smoking status"), optionLabel(SMOKING_OPTIONS, lastRequest.status_merokok)],
          [t("Olahraga/aktivitas fisik (30 hari)", "Exercise/physical activity (30 days)"), optionLabel(ACTIVITY_OPTIONS, lastRequest.aktivitas_fisik)],
          [t("Kesehatan umum", "General health"), optionLabel(HEALTH_OPTIONS, lastRequest.kesehatan_umum)],
          [
            t("Hari kesehatan fisik buruk (30 hari)", "Days of poor physical health (30 days)"),
            String(lastRequest.hari_kesehatan_fisik_tidak_baik),
          ],
          [t("Pendidikan", "Education"), optionLabel(EDUCATION_OPTIONS, lastRequest.pendidikan)],
          [t("Pekerjaan", "Employment"), optionLabel(EMPLOYMENT_OPTIONS, lastRequest.pekerjaan)],
          [t("Pendapatan rumah tangga", "Household income"), optionLabel(INCOME_OPTIONS, lastRequest.pendapatan)],
        ];
      })()
    : [];

  function handlePdf() {
    const previous = document.title;
    const stamp = new Date().toISOString().slice(0, 10);
    document.title = `${APP_NAME}-hasil-${stamp}`;
    const restore = () => {
      document.title = previous;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
  }

  function handleReset() {
    reset();
    router.push("/cek-risiko");
  }

  return (
    <div className="stack" style={{ gap: 22 }}>
      <div className="no-print">
        <PageHeader
          title={t("Hasil", "Result")}
          subtitle={t(
            "Kategori risiko terhadap ambang operasional model.",
            "Risk category relative to the model's operating threshold."
          )}
          action={
            <div className="row">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handlePdf}
                title={t(
                  "Pada jendela cetak, pilih \u201cSimpan sebagai PDF\u201d.",
                  "In the print dialog, choose \u201cSave as PDF\u201d."
                )}
              >
                <DownloadIcon />
                {t("Unduh PDF / Cetak", "Download PDF / Print")}
              </button>
              <button type="button" className="btn" onClick={handleReset}>
                <RefreshIcon />
                {t("Isi ulang", "Start over")}
              </button>
            </div>
          }
        />
        <p className="hint" style={{ marginTop: -8 }}>
          {t(
            "Untuk menyimpan PDF, pilih \u201cSimpan sebagai PDF\u201d pada jendela cetak. Bawa ringkasan ini saat berkonsultasi dengan tenaga kesehatan.",
            "To save a PDF, choose \u201cSave as PDF\u201d in the print dialog. Bring this summary when you consult a health worker."
          )}
        </p>
      </div>

      <section className={`banner ${above ? "banner-above" : "banner-below"}`}>
        <div className="row" style={{ marginBottom: 8 }}>
          <span className={`badge ${above ? "badge-danger" : "badge-ok"}`}>
            {above ? (
              <AlertIcon size={14} />
            ) : (
              <CheckIcon size={14} />
            )}
            {t("Kategori risiko", "Risk category")}
          </span>
        </div>
        <h2>
          {above
            ? t("Di atas ambang", "Above threshold")
            : t("Di bawah ambang", "Below threshold")}
        </h2>
        <p style={{ marginTop: 6, maxWidth: 720 }}>
          {above
            ? t(
                "Skor model berada di atas ambang operasional. Ini bukan diagnosis, melainkan sinyal untuk melakukan pemeriksaan lanjutan.",
                "The model score is above the operating threshold. This is not a diagnosis, but a signal to seek further testing."
              )
            : t(
                "Skor model berada di bawah ambang operasional. Tetap jalankan skrining berkala dan gaya hidup sehat.",
                "The model score is below the operating threshold. Keep up periodic screening and a healthy lifestyle."
              )}
        </p>
      </section>

      <section className="grid grid-4">
        <div className="metric">
          <div className="metric-label">{t("Kategori", "Category")}</div>
          <div className="metric-value">
            {above ? t("Di atas", "Above") : t("Di bawah", "Below")}
          </div>
        </div>
        <div className="metric">
          <div className="metric-label">{t("Ambang (log-odds)", "Threshold (log-odds)")}</div>
          <div className="metric-value">{fmt(thresholdLogOdds, 2, lang)}</div>
          <div className="hint">
            {t("setara skor probabilitas", "equals probability score")} {fmt(result.threshold, 4, lang)}
          </div>
        </div>
        <div className="metric">
          <div className="metric-label">{t("Skor model (log-odds)", "Model score (log-odds)")}</div>
          <div className="metric-value">{fmt(total, 2, lang)}</div>
        </div>
        <div className="metric">
          <div className="metric-label">{t("Faktor utama", "Top factor")}</div>
          <div className="metric-value" style={{ fontSize: 17 }}>
            {top ? featureLabel(top.feature, top.label, lang) : "—"}
          </div>
        </div>
      </section>

      <section className="grid grid-2">
        <article className="card">
          <h3 className="section-title">{t("Kontribusi tiap variabel", "Feature contributions")}</h3>
          <p className="hint" style={{ marginBottom: 14 }}>
            {t(
              "Nilai SHAP pada skala log-odds. Merah menaikkan skor, hijau menurunkannya.",
              "SHAP values on the log-odds scale. Coral raises the score, green lowers it."
            )}
          </p>
          <ShapChart items={result.shap_contributions} />
        </article>

        <div className="stack">
          <article className="card">
            <h3 className="section-title">{t("Posisi terhadap ambang", "Position vs threshold")}</h3>
            <ThresholdScale value={total} threshold={thresholdLogOdds} />
            <div className="row" style={{ marginTop: 12 }}>
              <span className="badge">
                {raising} {t("faktor menaikkan", "raising factors")}
              </span>
              <span className="badge">
                {lowering} {t("faktor menurunkan", "lowering factors")}
              </span>
            </div>
          </article>

          <article className="card">
            <div className="spread" style={{ marginBottom: 10 }}>
              <h3 className="section-title" style={{ marginBottom: 0 }}>
                {t("Rekomendasi tindak lanjut", "Follow-up recommendation")}
              </h3>
              <span className="badge badge-draft">
                {text(DRAFT_BADGE, lang)}
              </span>
            </div>
            <p className="muted small" style={{ marginBottom: 10 }}>
              {text(recommendation.title, lang)}
            </p>
            <ul className="list">
              {recommendation.items[lang].map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className="card">
        <h3 className="section-title">{t("Faktor yang bisa diubah", "Modifiable factors")}</h3>
        {modifiable.length === 0 ? (
          <p className="muted">
            {t(
              "Berdasarkan jawaban Anda, tidak ada faktor BMI, aktivitas fisik, atau merokok yang perlu diubah.",
              "Based on your answers, there is no BMI, physical activity, or smoking factor to change."
            )}
          </p>
        ) : (
          <ul className="list">
            {modifiable.map((item) => (
              <li key={item.feature}>
                <strong>{text(MODIFIABLE_LABEL[item.feature], lang)}</strong>:{" "}
                {text(item.advice, lang)}
                {item.contribution !== null ? (
                  <span className="hint">
                    {" "}
                    ({t("kontribusi SHAP", "SHAP contribution")}{" "}
                    {item.contribution >= 0 ? "+" : "−"}
                    {fmt(Math.abs(item.contribution), 2, lang)})
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        <p className="hint" style={{ marginTop: 12 }}>
          {t(
            "Saran ditentukan dari jawaban Anda dan anjuran kesehatan umum, bukan dari arah kontribusi SHAP. Kontribusi SHAP menunjukkan pengaruh variabel terhadap skor model, bukan hubungan sebab-akibat.",
            "Advice is based on your answers and general health guidance, not on the direction of the SHAP contribution. SHAP shows how a variable moves the model score, not cause and effect."
          )}
        </p>
      </section>

      <Disclaimer />

      <div className="no-print row">
        <Link href="/tindak-lanjut" className="btn btn-primary">
          {t("Lanjut ke tindak lanjut", "Continue to follow-up")}
          <ArrowRightIcon size={16} />
        </Link>
        <Link href="/tentang-model" className="btn btn-ghost">
          {t("Cara membaca hasil", "How to read this result")}
        </Link>
      </div>

      <section className="print-only">
        <h1 style={{ fontSize: 22, marginBottom: 8 }}>
          {t("Ringkasan hasil", "Result summary")} — {APP_NAME}
        </h1>
        <p style={{ marginBottom: 12 }}>{today}</p>
        <p style={{ marginBottom: 6 }}>
          <strong>{t("Kategori", "Category")}:</strong>{" "}
          {above ? t("Di atas ambang", "Above threshold") : t("Di bawah ambang", "Below threshold")}
        </p>
        <p style={{ marginBottom: 6 }}>
          <strong>{t("Ambang operasional", "Operating threshold")}:</strong>{" "}
          {fmt(thresholdLogOdds, 2, lang)} {t("log-odds", "log-odds")} (
          {t("setara skor probabilitas", "equals probability score")} {fmt(result.threshold, 4, lang)})
        </p>
        <p style={{ marginBottom: 6 }}>
          <strong>{t("Skor model", "Model score")}:</strong> {fmt(total, 3, lang)}{" "}
          {t("log-odds", "log-odds")}
        </p>
        <p style={{ marginBottom: 6 }}>
          <strong>{t("Tiga faktor utama", "Top three factors")}:</strong>{" "}
          {sorted
            .slice(0, 3)
            .map((item) => featureLabel(item.feature, item.label, lang))
            .join(", ")}
        </p>
        <p style={{ marginBottom: 6 }}>
          <strong>{t("Rekomendasi", "Recommendation")}:</strong>{" "}
          {recommendation.items[lang].join(" ")}
        </p>
        {inputRows.length ? (
          <>
            <h2 style={{ fontSize: 16, margin: "16px 0 6px" }}>
              {t("Data yang diisi", "Information entered")}
            </h2>
            <table className="print-table">
              <tbody>
                {inputRows.map(([label, value]) => (
                  <tr key={label}>
                    <td>{label}</td>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : null}
        <p style={{ marginTop: 12 }}>
          <strong>{t("Catatan untuk konsultasi", "Note for your consultation")}:</strong>{" "}
          {t(
            "Hasil ini adalah identifikasi awal dari jawaban kuesioner, bukan hasil laboratorium. Tenaga kesehatan dapat menentukan perlu tidaknya pemeriksaan gula darah puasa, HbA1c, atau tes toleransi glukosa oral.",
            "This is an initial identification from questionnaire answers, not a laboratory result. A health worker can decide whether a fasting glucose, HbA1c, or oral glucose tolerance test is needed."
          )}
        </p>
        <p style={{ marginTop: 12, fontSize: 12 }}>
          {t(
            `Bukan alat diagnosis medis. Model BRFSS ${MODEL.years}, populasi Amerika Serikat.`,
            `Not a medical diagnostic tool. BRFSS ${MODEL.years} model, United States population.`
          )}
        </p>
      </section>
    </div>
  );
}
