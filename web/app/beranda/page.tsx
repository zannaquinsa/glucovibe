"use client";

import Link from "next/link";
import { Disclaimer } from "@/components/Disclaimer";
import {
  ArrowRightIcon,
  CalendarIcon,
  ChartIcon,
  ClipboardIcon,
  MapPinIcon,
} from "@/components/Icons";
import { PageHeader } from "@/components/PageHeader";
import { LINKS } from "@/lib/config";
import { useT } from "@/lib/settings";

export default function HomePage() {
  const t = useT();

  return (
    <div className="stack" style={{ gap: 26 }}>
      <PageHeader
        title={t("Beranda", "Home")}
        subtitle={t(
          "Identifikasi awal status diabetes dari data yang mudah Anda isi.",
          "Early identification of diabetes status from information you can easily provide."
        )}
      />

      <section className="cta-grid">
        <Link href="/cek-risiko" className="cta cta-primary">
          <span className="cta-icon">
            <ArrowRightIcon size={20} />
          </span>
          <h3>{t("Mulai cek risiko", "Start risk check")}</h3>
          <p>
            {t(
              "11 pertanyaan, sekitar 2 menit. Tanpa tes laboratorium.",
              "11 questions, about 2 minutes. No lab test required."
            )}
          </p>
        </Link>

        <a
          href={LINKS.facilities}
          target="_blank"
          rel="noreferrer"
          className="cta cta-secondary cta-outline"
        >
          <span className="cta-icon">
            <MapPinIcon size={20} />
          </span>
          <h3>{t("Cari fasilitas kesehatan", "Find a health facility")}</h3>
          <p>{t("Buka peta di tab baru.", "Opens the map in a new tab.")}</p>
        </a>
      </section>

      <section>
        <h2 className="section-title">{t("Cara kerja", "How it works")}</h2>
        <div className="grid grid-3 steps">
          <article className="card">
            <div className="icon-tile" style={{ marginBottom: 14 }}>
              <ClipboardIcon size={21} />
            </div>
            <h3 style={{ fontSize: 17, marginBottom: 6 }}>
              {t("Isi data", "Enter your data")}
            </h3>
            <p className="muted small">
              {t(
                "Usia, BMI, gaya hidup, dan data sosial. Tanpa tes laboratorium.",
                "Age, BMI, lifestyle, and social data. No laboratory test."
              )}
            </p>
          </article>

          <article className="card">
            <div className="icon-tile" style={{ marginBottom: 14 }}>
              <ChartIcon size={21} />
            </div>
            <h3 style={{ fontSize: 17, marginBottom: 6 }}>
              {t("Lihat hasil", "See the result")}
            </h3>
            <p className="muted small">
              {t(
                "Kategori di atas atau di bawah ambang, beserta faktor yang memengaruhi.",
                "A category above or below the threshold, plus the factors behind it."
              )}
            </p>
          </article>

          <article className="card">
            <div className="icon-tile" style={{ marginBottom: 14 }}>
              <CalendarIcon size={21} />
            </div>
            <h3 style={{ fontSize: 17, marginBottom: 6 }}>
              {t("Tindak lanjut", "Follow up")}
            </h3>
            <p className="muted small">
              {t(
                "Periksa ke tenaga kesehatan bila disarankan, dan pasang pengingat.",
                "See a health worker if advised, and set a reminder."
              )}
            </p>
          </article>
        </div>
      </section>

      <section className="card card-flat">
        <div className="spread">
          <div>
            <h3 style={{ fontSize: 17, marginBottom: 4 }}>
              {t("Ingin tahu dari mana angkanya?", "Where do the numbers come from?")}
            </h3>
            <p className="muted small">
              {t(
                "Sumber data, kinerja pada data uji, dan keterbatasan model dijelaskan di halaman Tentang model.",
                "Data source, test performance, and model limitations are explained on the About model page."
              )}
            </p>
          </div>
          <Link href="/tentang-model" className="btn btn-ghost">
            {t("Buka Tentang model", "Open About model")}
            <ArrowRightIcon size={16} />
          </Link>
        </div>
      </section>

      <Disclaimer compact />
    </div>
  );
}
