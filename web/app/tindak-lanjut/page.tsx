"use client";

import { useMemo, useState } from "react";
import { Disclaimer } from "@/components/Disclaimer";
import {
  CalendarIcon,
  DownloadIcon,
  MapPinIcon,
} from "@/components/Icons";
import { PageHeader } from "@/components/PageHeader";
import { APP_NAME, LINKS } from "@/lib/config";
import { downloadReminder, googleCalendarUrl } from "@/lib/ics";
import { useSettings, useT } from "@/lib/settings";

export default function FollowUpPage() {
  const t = useT();
  const { lang } = useSettings();
  const [date, setDate] = useState("");

  const today = useMemo(() => {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    const local = new Date(now.getTime() - offset * 60_000);
    return local.toISOString().slice(0, 10);
  }, []);

  const prettyDate = date
    ? new Date(`${date}T00:00:00`).toLocaleDateString(
        lang === "id" ? "id-ID" : "en-US",
        { day: "numeric", month: "long", year: "numeric" }
      )
    : "";

  const reminderTitle = t("Pengingat pemeriksaan diabetes", "Diabetes check-up reminder");
  const reminderText = t(
    `Pengingat dari ${APP_NAME}. Hasil identifikasi awal bukan diagnosis; konsultasikan dengan tenaga kesehatan.`,
    `Reminder from ${APP_NAME}. Initial identification results are not a diagnosis; consult a health worker.`
  );

  function handleDownload() {
    if (!date) return;
    downloadReminder(date, reminderTitle, reminderText);
  }

  const checkups = [
    {
      id: "Glukosa darah puasa",
      en: "Fasting plasma glucose",
      descId: "Pemeriksaan gula darah setelah puasa 8–12 jam.",
      descEn: "Blood glucose after 8–12 hours of fasting.",
    },
    {
      id: "HbA1c",
      en: "HbA1c",
      descId: "Rata-rata gula darah 2–3 bulan terakhir.",
      descEn: "Average blood glucose over the last 2–3 months.",
    },
    {
      id: "Tes toleransi glukosa oral (TTGO)",
      en: "Oral glucose tolerance test (OGTT)",
      descId: "Gula darah diukur 2 jam setelah minum larutan 75 g glukosa.",
      descEn: "Blood glucose measured 2 hours after drinking a 75 g glucose solution.",
    },
    {
      id: "Tekanan darah",
      en: "Blood pressure",
      descId: "Diukur saat tenang, idealnya dua kali pengukuran.",
      descEn: "Measured at rest, ideally twice.",
    },
    {
      id: "Profil lipid",
      en: "Lipid profile",
      descId: "Kolesterol total, LDL, HDL, dan trigliserida.",
      descEn: "Total cholesterol, LDL, HDL, and triglycerides.",
    },
  ];

  const preparation = [
    {
      id: "Bawa ringkasan hasil dari halaman Hasil (tombol Unduh PDF / Cetak).",
      en: "Bring the summary from the Result page (Download PDF / Print button).",
    },
    {
      id: "Jika akan memeriksa gula darah puasa, jangan makan atau minum berkalori minimal 8 jam sebelumnya; air putih boleh.",
      en: "For a fasting glucose test, have no food or caloric drinks for at least 8 hours beforehand; water is fine.",
    },
    {
      id: "Catat obat atau suplemen yang sedang dikonsumsi serta riwayat diabetes dalam keluarga.",
      en: "Note any medicines or supplements you take and any family history of diabetes.",
    },
    {
      id: "Catat keluhan yang dirasakan, misalnya sering haus, sering buang air kecil, mudah lelah, atau berat badan turun tanpa sebab.",
      en: "Note any symptoms, such as frequent thirst or urination, tiredness, or unexplained weight loss.",
    },
  ];

  const questions = [
    {
      id: "Apakah saya perlu memeriksa gula darah puasa, HbA1c, atau TTGO?",
      en: "Do I need a fasting glucose, HbA1c, or OGTT test?",
    },
    {
      id: "Apa arti hasil pemeriksaan tersebut bagi kondisi saya?",
      en: "What do the test results mean for my condition?",
    },
    {
      id: "Seberapa sering saya perlu memeriksa ulang?",
      en: "How often should I be re-tested?",
    },
    {
      id: "Perubahan gaya hidup apa yang paling penting untuk saya?",
      en: "Which lifestyle changes matter most for me?",
    },
    {
      id: "Apakah saya juga perlu memeriksa tekanan darah atau kolesterol?",
      en: "Should I also have my blood pressure or cholesterol checked?",
    },
  ];

  const tips = [
    {
      id: "Aktivitas fisik 150 menit per minggu",
      en: "150 minutes of activity per week",
      descId: "Jalan cepat, bersepeda, atau olahraga ringan yang rutin.",
      descEn: "Brisk walking, cycling, or regular light exercise.",
    },
    {
      id: "Pola makan seimbang",
      en: "Balanced meals",
      descId: "Perbanyak sayur, buah, dan protein; batasi gula serta makanan olahan.",
      descEn: "More vegetables, fruit, and protein; limit sugar and processed food.",
    },
    {
      id: "Berhenti merokok",
      en: "Quit smoking",
      descId: "Manfaat mulai terasa dalam hitungan minggu setelah berhenti.",
      descEn: "Benefits begin within weeks of quitting.",
    },
    {
      id: "Tidur dan kelola stres",
      en: "Sleep and stress",
      descId: "Usahakan 7–8 jam tidur dan kelola stres secara teratur.",
      descEn: "Aim for 7–8 hours of sleep and manage stress regularly.",
    },
  ];

  return (
    <div className="stack" style={{ gap: 22 }}>
      <PageHeader
        title={t("Tindak lanjut", "Follow-up")}
        subtitle={t(
          "Langkah praktis setelah melihat hasil. Semua dibuat di peramban Anda.",
          "Practical next steps after your result. Everything runs in your browser."
        )}
      />

      <section className="grid grid-2">
        <article className="card">
          <div className="row" style={{ marginBottom: 12 }}>
            <div className="icon-tile">
              <CalendarIcon />
            </div>
            <h3 style={{ fontSize: 18 }}>{t("Pengingat pemeriksaan", "Check-up reminder")}</h3>
          </div>
          <p className="muted small" style={{ marginBottom: 14 }}>
            {t(
              "Pilih tanggal, lalu tambahkan ke Google Calendar atau unduh berkas .ics untuk Apple Calendar dan kalender lain.",
              "Pick a date, then add it to Google Calendar or download an .ics file for Apple Calendar and other calendars."
            )}
          </p>
          <label className="field">
            <span className="label">{t("Tanggal pengingat", "Reminder date")}</span>
            <input
              className="input"
              type="date"
              min={today}
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </label>
          <div className="row" style={{ marginTop: 14 }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!date}
              onClick={handleDownload}
            >
              <DownloadIcon />
              {t("Unduh .ics", "Download .ics")}
            </button>
            {date ? (
              <a
                className="btn btn-ghost"
                href={googleCalendarUrl(date, reminderTitle, reminderText)}
                target="_blank"
                rel="noreferrer"
              >
                <CalendarIcon size={18} />
                {t("Tambah ke Google Calendar", "Add to Google Calendar")}
              </a>
            ) : (
              <button type="button" className="btn btn-ghost" disabled>
                <CalendarIcon size={18} />
                {t("Tambah ke Google Calendar", "Add to Google Calendar")}
              </button>
            )}
          </div>
          {date ? <p className="hint" style={{ marginTop: 8 }}>{prettyDate}</p> : null}
          <p className="hint" style={{ marginTop: 12 }}>
            {t(
              "Berkas .ics dibuat di perangkat Anda dan tidak dikirim ke server. Tombol Google Calendar membuka Google di tab baru dan hanya membawa judul serta tanggal pengingat, tanpa data kesehatan.",
              "The .ics file is generated on your device and not sent to a server. The Google Calendar button opens Google in a new tab with only the reminder title and date, no health data."
            )}
          </p>
        </article>

        <article className="card">
          <div className="row" style={{ marginBottom: 12 }}>
            <div className="icon-tile">
              <MapPinIcon />
            </div>
            <h3 style={{ fontSize: 18 }}>
              {t("Cari fasilitas kesehatan", "Find a health facility")}
            </h3>
          </div>
          <p className="muted small" style={{ marginBottom: 14 }}>
            {t(
              "Buka peta untuk mencari rumah sakit, puskesmas, atau klinik terdekat di sekitar Anda.",
              "Open a map to find the nearest hospital, clinic, or community health centre."
            )}
          </p>
          <a
            className="btn btn-primary"
            href={LINKS.facilities}
            target="_blank"
            rel="noreferrer"
          >
            <MapPinIcon size={18} />
            {t("Buka peta", "Open the map")}
          </a>
          <p className="hint" style={{ marginTop: 12 }}>
            {t(
              "Tautan membuka tab baru dan diarahkan ke layanan peta pihak ketiga.",
              "The link opens a new tab and goes to a third-party map service."
            )}
          </p>
        </article>
      </section>

      <section className="card">
        <h3 className="section-title">
          {t("Pemeriksaan yang umum disarankan", "Commonly recommended tests")}
        </h3>
        <div className="grid grid-2">
          {checkups.map((item) => (
            <div key={item.en}>
              <strong>{t(item.id, item.en)}</strong>
              <p className="muted small">{t(item.descId, item.descEn)}</p>
            </div>
          ))}
        </div>
        <p className="hint" style={{ marginTop: 12 }}>
          {t(
            "Jenis dan jadwal pemeriksaan tetap ditentukan oleh tenaga kesehatan.",
            "The type and timing of tests are still decided by a health worker."
          )}
        </p>
      </section>

      <section className="grid grid-2">
        <article className="card">
          <h3 className="section-title">
            {t("Persiapan sebelum ke fasilitas kesehatan", "Before visiting a health facility")}
          </h3>
          <ul className="list">
            {preparation.map((item) => (
              <li key={item.en}>{t(item.id, item.en)}</li>
            ))}
          </ul>
        </article>
        <article className="card">
          <h3 className="section-title">
            {t("Pertanyaan yang bisa diajukan ke dokter", "Questions to ask your doctor")}
          </h3>
          <ul className="list">
            {questions.map((item) => (
              <li key={item.en}>{t(item.id, item.en)}</li>
            ))}
          </ul>
        </article>
      </section>
      <p className="hint" style={{ marginTop: -10 }}>
        {t(
          "Jenis pemeriksaan mengacu pada ADA Standards of Care in Diabetes 2025 dan Pedoman PERKENI 2021.",
          "Test types follow the ADA Standards of Care in Diabetes 2025 and the PERKENI 2021 guideline."
        )}
      </p>

      <section className="card">
        <h3 className="section-title">{t("Tips gaya hidup", "Lifestyle tips")}</h3>
        <ul className="list">
          {tips.map((item) => (
            <li key={item.en}>
              <strong>{t(item.id, item.en)}.</strong>{" "}
              <span className="muted">{t(item.descId, item.descEn)}</span>
            </li>
          ))}
        </ul>
      </section>

      <Disclaimer />
    </div>
  );
}
