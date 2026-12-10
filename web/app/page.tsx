"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Disclaimer } from "@/components/Disclaimer";
import { ArrowRightIcon, HeartPulseIcon } from "@/components/Icons";
import { APP_NAME } from "@/lib/config";
import { useT } from "@/lib/settings";

// Tinggi area 3D menyesuaikan tinggi layar agar maskot, orbit, dan petunjuk selalu utuh.
const HERO_3D_HEIGHT = "clamp(380px, 62vh, 600px)";

// Three.js hanya dimuat di peramban.
const Mascot3D = dynamic(() => import("@/components/Mascot3D").then((m) => m.Mascot3D), {
  ssr: false,
  loading: () => <div className="mascot3d mascot3d-loading" style={{ height: HERO_3D_HEIGHT }} />,
});

/** Menambahkan kelas "in" saat elemen masuk layar. */
function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/** Angka yang menghitung naik saat terlihat. */
function CountUp({ to, decimals = 0, suffix = "" }: { to: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(to);

  useEffect(() => {
    const el = ref.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el || reduce || !("IntersectionObserver" in window)) return;
    setVal(0);
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / 1400);
        setVal(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);

  return (
    <span ref={ref}>
      {val.toLocaleString("id-ID", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}

export default function LandingPage() {
  const t = useT();
  useReveal();

  return (
    <div className="landing">
      <span className="blob blob-1" aria-hidden />
      <span className="blob blob-2" aria-hidden />
      <span className="blob blob-4" aria-hidden />
      <span className="blob blob-5" aria-hidden />

      <header className="landing-top">
        <span className="landing-brand">
          <HeartPulseIcon size={24} />
          {APP_NAME}
        </span>
        <Link href="/beranda" className="btn btn-ghost landing-enter">
          {t("Jelajahi aplikasi", "Explore the app")}
          <ArrowRightIcon size={16} />
        </Link>
      </header>

      {/* ---------- hero ---------- */}
      <section className="hero">
        <div className="hero-text">
          <h1 className="fade-up" style={{ animationDelay: "0.1s" }}>
            {t("Kenali diabetes ", "Know diabetes ")}
            <span className="hl">{t("lebih awal", "earlier")}</span>
          </h1>
          <p className="hero-sub fade-up" style={{ animationDelay: "0.2s" }}>
            {t("11 pertanyaan · 2 menit · tanpa tes laboratorium", "11 questions · 2 minutes · no lab test")}
          </p>
          <div className="row fade-up" style={{ animationDelay: "0.3s" }}>
            <Link href="/cek-risiko" className="btn btn-primary btn-lg">
              {t("Mulai Cek Sekarang", "Start the Check Now")}
              <ArrowRightIcon size={16} />
            </Link>
            <a href="#diabetes" className="btn btn-ghost btn-lg">
              {t("Apa itu diabetes?", "What is diabetes?")}
            </a>
          </div>
        </div>

        <div className="hero-art">
          <span className="halo" aria-hidden />
          <Mascot3D
            height={HERO_3D_HEIGHT}
            orbit={[
              { kind: "heart", label: t("Jantung — penyakit kardiovaskular", "Heart — cardiovascular disease") },
              { kind: "kidney", label: t("Ginjal — nefropati diabetik", "Kidney — diabetic nephropathy") },
              { kind: "eye", label: t("Mata — retinopati diabetik", "Eye — diabetic retinopathy") },
              { kind: "nerve", label: t("Saraf — neuropati diabetik", "Nerves — diabetic neuropathy") },
              { kind: "foot", label: t("Kaki — ulkus kaki diabetik", "Foot — diabetic foot ulcer") },
              { kind: "brain", label: t("Otak — risiko stroke", "Brain — stroke risk") },
            ]}
          />
          <span className="drag-hint">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M21 12c0 2.2-4 4-9 4s-9-1.8-9-4 4-4 9-4c2 0 3.8.3 5.3.8" />
              <path d="M15 6.5 17.5 8.8 15 11" />
              <path d="M12 16v4" opacity="0.5" />
            </svg>
            {t("Geser untuk memutar · sentuh gelembung untuk melihat komplikasi", "Drag to rotate · tap a bubble to see complications")}
          </span>
        </div>
      </section>

      {/* ---------- angka ---------- */}
      <section className="lstats reveal" aria-label={t("Angka diabetes", "Diabetes figures")}>
        <div className="lstat">
          <strong>
            <CountUp to={830} suffix={t(" juta", " million")} />
          </strong>
          <p>{t("orang hidup dengan diabetes di dunia", "people living with diabetes worldwide")}</p>
          <span className="src">WHO, 2024</span>
        </div>
        <div className="lstat">
          <strong>
            <CountUp to={589} suffix={t(" juta", " million")} />
          </strong>
          <p>{t("orang dewasa 20–79 tahun hidup dengan diabetes", "adults aged 20–79 living with diabetes")}</p>
          <span className="src">IDF, 2024</span>
        </div>
        <div className="lstat lstat-coral">
          <strong>
            <CountUp to={252} suffix={t(" juta", " million")} />
          </strong>
          <p>{t("belum terdiagnosis, lebih dari 4 dari 10", "undiagnosed — more than 4 in 10")}</p>
          <span className="src">IDF, 2024</span>
        </div>
      </section>

      {/* ---------- edukasi singkat ---------- */}
      <section id="diabetes" className="landing-section">
        <h2 className="reveal">{t("Apa itu diabetes?", "What is diabetes?")}</h2>
        <div className="grid grid-3">
          <article className="card info reveal">
            <span className="info-num">01</span>
            <h3>{t("Gula darah tinggi", "High blood sugar")}</h3>
            <p className="muted">
              {t("Tubuh kurang menghasilkan atau tidak efektif memakai insulin.", "The body makes too little insulin or can't use it well.")}
            </p>
          </article>
          <article className="card info reveal" style={{ transitionDelay: "0.1s" }}>
            <span className="info-num">02</span>
            <h3>{t("Sering tak disadari", "Often unnoticed")}</h3>
            <p className="muted">
              {t("Gejala tipe 2 bisa ringan selama bertahun-tahun.", "Type 2 symptoms can stay mild for years.")}
            </p>
          </article>
          <article className="card info reveal" style={{ transitionDelay: "0.2s" }}>
            <span className="info-num">03</span>
            <h3>{t("Cek lebih awal", "Check early")}</h3>
            <p className="muted">
              {t("Tahu lebih cepat, tindak lanjut lebih cepat.", "Know sooner, act sooner.")}
            </p>
          </article>
        </div>
        <div className="edu-cta reveal">
          <Link href="/cek-risiko" className="btn btn-primary btn-lg">
            {t("Mulai Cek Sekarang", "Start the Check Now")}
            <ArrowRightIcon size={16} />
          </Link>
          <span>{t("11 pertanyaan · sekitar 2 menit · data tidak disimpan", "11 questions · about 2 minutes · data is not stored")}</span>
        </div>
      </section>

      <section className="landing-section" style={{ paddingTop: 28 }}>
        <Disclaimer />
      </section>
    </div>
  );
}
