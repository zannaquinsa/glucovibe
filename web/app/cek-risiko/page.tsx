"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { BmiWidget } from "@/components/BmiWidget";
import { PageHeader } from "@/components/PageHeader";
import { predictRisk } from "@/lib/api";
import { useAssessment } from "@/lib/assessment";
import { computeBmi } from "@/lib/bmi";
import { incomeHint } from "@/lib/currency";
import {
  ACTIVITY_OPTIONS,
  EDUCATION_OPTIONS,
  EMPLOYMENT_OPTIONS,
  HEALTH_OPTIONS,
  INCOME_OPTIONS,
  SEX_OPTIONS,
  SMOKING_OPTIONS,
} from "@/lib/options";
import { useSettings, useT } from "@/lib/settings";
import type { PredictRequest } from "@/lib/types";

const INITIAL: PredictRequest = {
  jenis_kelamin: "Laki-laki",
  umur: 35,
  tinggi_cm: 170,
  berat_kg: 70,
  status_merokok: "Tidak pernah merokok",
  aktivitas_fisik: "Ya",
  kesehatan_umum: "Baik",
  hari_kesehatan_fisik_tidak_baik: 0,
  pendidikan: "SMA/SMK/GED",
  pekerjaan: "Bekerja (upah)",
  pendapatan: "50k-<75k USD",
};

const STEP_KEYS = ["identitas", "gaya-hidup", "sosiodemografi"] as const;

type Errors = Partial<Record<keyof PredictRequest | "bmi", string>>;

export default function CheckRiskPage() {
  const t = useT();
  const { lang, currency } = useSettings();
  const router = useRouter();
  const { setAssessment } = useAssessment();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<PredictRequest>(INITIAL);
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const bmi = useMemo(
    () => computeBmi(form.tinggi_cm, form.berat_kg),
    [form.tinggi_cm, form.berat_kg]
  );

  const income = INCOME_OPTIONS.find((item) => item.value === form.pendapatan);

  function update<K extends keyof PredictRequest>(
    key: K,
    value: PredictRequest[K]
  ) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function validate(target: number): boolean {
    const next: Errors = {};

    if (target >= 0) {
      if (!Number.isInteger(form.umur) || form.umur < 18 || form.umur > 120) {
        next.umur = t(
          "Umur harus berupa bilangan bulat antara 18 dan 120 tahun.",
          "Age must be a whole number between 18 and 120."
        );
      }
      if (
        !Number.isFinite(form.tinggi_cm) ||
        form.tinggi_cm < 100 ||
        form.tinggi_cm > 250
      ) {
        next.tinggi_cm = t(
          "Tinggi badan harus antara 100 dan 250 cm.",
          "Height must be between 100 and 250 cm."
        );
      }
      if (
        !Number.isFinite(form.berat_kg) ||
        form.berat_kg < 30 ||
        form.berat_kg > 250
      ) {
        next.berat_kg = t(
          "Berat badan harus antara 30 dan 250 kg.",
          "Weight must be between 30 and 250 kg."
        );
      }
      if (bmi < 12 || bmi > 70) {
        next.bmi = t(
          "BMI di luar rentang model (12–70). Periksa tinggi dan berat badan.",
          "BMI is outside the model range (12–70). Check height and weight."
        );
      }
    }

    if (target >= 1) {
      if (
        !Number.isInteger(form.hari_kesehatan_fisik_tidak_baik) ||
        form.hari_kesehatan_fisik_tidak_baik < 0 ||
        form.hari_kesehatan_fisik_tidak_baik > 30
      ) {
        next.hari_kesehatan_fisik_tidak_baik = t(
          "Jumlah hari harus berupa bilangan bulat antara 0 dan 30.",
          "Number of days must be a whole number between 0 and 30."
        );
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function goNext() {
    if (!validate(step)) return;
    setStep((value) => Math.min(value + 1, STEP_KEYS.length - 1));
  }

  async function submit() {
    if (!validate(2)) return;
    setLoading(true);
    setServerError("");
    try {
      const result = await predictRisk(form);
      setAssessment(result, form);
      router.push("/hasil");
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : t("Gagal menghubungi server.", "Could not reach the server.")
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="stack" style={{ gap: 22 }}>
      <PageHeader
        title={t("Cek risiko", "Check risk")}
        subtitle={t(
          "Tiga langkah singkat. Tidak ada data yang disimpan.",
          "Three short steps. Nothing is stored."
        )}
      />

      <div className="stepper">
        {STEP_KEYS.map((key, index) => (
          <span
            key={key}
            className={`step${index === step ? " active" : ""}${
              index < step ? " done" : ""
            }`}
          >
            <span className="step-num">{index + 1}</span>
            {t(
              ["Identitas", "Gaya hidup", "Sosiodemografi"][index],
              ["Identity", "Lifestyle", "Socio-demographics"][index]
            )}
          </span>
        ))}
      </div>

      <form
        className="card"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (step === STEP_KEYS.length - 1) void submit();
          else goNext();
        }}
      >
        {step === 0 ? (
          <div className="stack">
            <div className="field">
              <span className="label">{t("Jenis kelamin", "Sex")}</span>
              <div className="segmented">
                {SEX_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`segment${
                      form.jenis_kelamin === option.value ? " active" : ""
                    }`}
                    aria-pressed={form.jenis_kelamin === option.value}
                    onClick={() => update("jenis_kelamin", option.value)}
                  >
                    {option[lang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-3">
              <label className="field">
                <span className="label">{t("Umur (tahun)", "Age (years)")}</span>
                <div className="range-row">
                  <input
                    type="range"
                    min={18}
                    max={120}
                    value={Number.isFinite(form.umur) ? form.umur : 18}
                    onChange={(event) => update("umur", Number(event.target.value))}
                    aria-label={t("Geser umur", "Age slider")}
                  />
                  <input
                    className={`input${errors.umur ? " input-error" : ""}`}
                    type="number"
                    min={18}
                    max={120}
                    value={Number.isFinite(form.umur) ? form.umur : ""}
                    onChange={(event) => update("umur", Number(event.target.value))}
                  />
                </div>
                {errors.umur ? <span className="error">{errors.umur}</span> : null}
              </label>

              <label className="field">
                <span className="label">{t("Tinggi badan (cm)", "Height (cm)")}</span>
                <div className="range-row">
                  <input
                    type="range"
                    min={100}
                    max={250}
                    value={form.tinggi_cm}
                    onChange={(event) =>
                      update("tinggi_cm", Number(event.target.value))
                    }
                  />
                  <input
                    className={`input${errors.tinggi_cm ? " input-error" : ""}`}
                    type="number"
                    min={100}
                    max={250}
                    value={Number.isFinite(form.tinggi_cm) ? form.tinggi_cm : ""}
                    onChange={(event) =>
                      update("tinggi_cm", Number(event.target.value))
                    }
                  />
                </div>
                {errors.tinggi_cm ? (
                  <span className="error">{errors.tinggi_cm}</span>
                ) : null}
              </label>

              <label className="field">
                <span className="label">{t("Berat badan (kg)", "Weight (kg)")}</span>
                <div className="range-row">
                  <input
                    type="range"
                    min={30}
                    max={250}
                    value={form.berat_kg}
                    onChange={(event) =>
                      update("berat_kg", Number(event.target.value))
                    }
                  />
                  <input
                    className={`input${errors.berat_kg ? " input-error" : ""}`}
                    type="number"
                    min={30}
                    max={250}
                    value={Number.isFinite(form.berat_kg) ? form.berat_kg : ""}
                    onChange={(event) =>
                      update("berat_kg", Number(event.target.value))
                    }
                  />
                </div>
                {errors.berat_kg ? (
                  <span className="error">{errors.berat_kg}</span>
                ) : null}
              </label>
            </div>

            <BmiWidget heightCm={form.tinggi_cm} weightKg={form.berat_kg} />
            {errors.bmi ? <span className="error">{errors.bmi}</span> : null}
          </div>
        ) : null}

        {step === 1 ? (
          <div className="stack">
            <label className="field">
              <span className="label">{t("Status merokok", "Smoking status")}</span>
              <select
                className="select"
                value={form.status_merokok}
                onChange={(event) =>
                  update(
                    "status_merokok",
                    event.target.value as PredictRequest["status_merokok"]
                  )
                }
              >
                {SMOKING_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option[lang]}
                  </option>
                ))}
              </select>
            </label>

            <div className="field">
              <span className="label">
                {t(
                  "Olahraga atau aktivitas fisik selain pekerjaan dalam 30 hari terakhir",
                  "Exercise or physical activity outside your job in the past 30 days"
                )}
              </span>
              <div className="segmented">
                {ACTIVITY_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`segment${
                      form.aktivitas_fisik === option.value ? " active" : ""
                    }`}
                    aria-pressed={form.aktivitas_fisik === option.value}
                    onClick={() => update("aktivitas_fisik", option.value)}
                  >
                    {option[lang]}
                  </button>
                ))}
              </div>
              <span className="hint">
                {t(
                  "Misalnya jalan kaki, bersepeda, berkebun, atau berolahraga, berapa pun lamanya.",
                  "For example walking, cycling, gardening, or exercising, for any length of time."
                )}
              </span>
            </div>

            <label className="field">
              <span className="label">
                {t("Penilaian kesehatan umum", "General health")}
              </span>
              <select
                className="select"
                value={form.kesehatan_umum}
                onChange={(event) =>
                  update(
                    "kesehatan_umum",
                    event.target.value as PredictRequest["kesehatan_umum"]
                  )
                }
              >
                {HEALTH_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option[lang]}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="label">
                {t(
                  "Hari kesehatan fisik buruk (30 hari terakhir)",
                  "Poor physical health days (last 30 days)"
                )}
              </span>
              <div className="range-row">
                <input
                  type="range"
                  min={0}
                  max={30}
                  value={form.hari_kesehatan_fisik_tidak_baik}
                  onChange={(event) =>
                    update(
                      "hari_kesehatan_fisik_tidak_baik",
                      Number(event.target.value)
                    )
                  }
                />
                <input
                  className={`input${
                    errors.hari_kesehatan_fisik_tidak_baik ? " input-error" : ""
                  }`}
                  type="number"
                  min={0}
                  max={30}
                  value={form.hari_kesehatan_fisik_tidak_baik}
                  onChange={(event) =>
                    update(
                      "hari_kesehatan_fisik_tidak_baik",
                      Number(event.target.value)
                    )
                  }
                />
              </div>
              <span className="hint">
                {t(
                  "Jumlah hari dalam 30 hari terakhir ketika kesehatan fisik Anda terganggu, misalnya karena sakit (demam, flu, nyeri) atau cedera. Isi 0 jika tidak pernah.",
                  "Number of days in the last 30 days when your physical health was not good, e.g. due to illness (fever, flu, pain) or injury. Enter 0 if none."
                )}
              </span>
              {errors.hari_kesehatan_fisik_tidak_baik ? (
                <span className="error">
                  {errors.hari_kesehatan_fisik_tidak_baik}
                </span>
              ) : null}
            </label>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="stack">
            <label className="field">
              <span className="label">{t("Pendidikan terakhir", "Highest education")}</span>
              <select
                className="select"
                value={form.pendidikan}
                onChange={(event) =>
                  update(
                    "pendidikan",
                    event.target.value as PredictRequest["pendidikan"]
                  )
                }
              >
                {EDUCATION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option[lang]}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="label">{t("Status pekerjaan", "Employment status")}</span>
              <select
                className="select"
                value={form.pekerjaan}
                onChange={(event) =>
                  update(
                    "pekerjaan",
                    event.target.value as PredictRequest["pekerjaan"]
                  )
                }
              >
                {EMPLOYMENT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option[lang]}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="label">
                {t("Pendapatan rumah tangga per tahun", "Annual household income")}
              </span>
              <select
                className="select"
                value={form.pendapatan}
                onChange={(event) =>
                  update(
                    "pendapatan",
                    event.target.value as PredictRequest["pendapatan"]
                  )
                }
              >
                {INCOME_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option[lang]}
                  </option>
                ))}
              </select>
              {income ? (
                <span className="hint">
                  {incomeHint(income.min, income.max, currency, lang)}
                  {" · "}
                  {t(
                    "kurs ilustratif, model memakai kategori USD BRFSS",
                    "illustrative rate; the model uses BRFSS USD categories"
                  )}
                </span>
              ) : null}
            </label>

            <div className="alert alert-info">
              <span className="small">
                {t(
                  "Setelah tombol di bawah ditekan, data dikirim ke server untuk dihitung lalu hasilnya hanya disimpan di memori peramban ini.",
                  "When you submit, the data is sent to the server for scoring and the result is kept only in this browser's memory."
                )}
              </span>
            </div>
          </div>
        ) : null}

        {serverError ? (
          <p className="error" style={{ marginTop: 14 }}>
            {serverError}
          </p>
        ) : null}

        <div className="spread" style={{ marginTop: 24 }}>
          {step === 0 ? (
            <Link href="/beranda" className="btn btn-ghost">
              {t("← Ke Beranda", "← To Home")}
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn-ghost"
              disabled={loading}
              onClick={() => setStep((value) => Math.max(0, value - 1))}
            >
              {t("← Kembali", "← Back")}
            </button>
          )}

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {step === STEP_KEYS.length - 1
              ? loading
                ? t("Menghitung…", "Scoring…")
                : t("Lihat hasil", "See result")
              : t("Lanjut", "Next")}
          </button>
        </div>
      </form>

      <p className="hint">
        {t(
          "Dengan melanjutkan, Anda memahami bahwa hasil ini bukan diagnosis dan hanya untuk identifikasi awal.",
          "By continuing, you understand this result is not a diagnosis and is for early identification only."
        )}
      </p>
    </div>
  );
}
