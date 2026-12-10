"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { ComponentType } from "react";
import { useAssessment } from "@/lib/assessment";
import { APP_NAME } from "@/lib/config";
import { useT } from "@/lib/settings";
import {
  CalendarIcon,
  ChartIcon,
  ClipboardIcon,
  GearIcon,
  HeartPulseIcon,
  HomeIcon,
  InfoIcon,
  LockIcon,
  PanelIcon,
} from "./Icons";

interface NavItem {
  href: string;
  id: string;
  en: string;
  Icon: ComponentType<{ size?: number }>;
  /** "lock": belum bisa dipakai sebelum cek risiko; "soft": bisa dibuka tapi lebih berguna setelahnya. */
  needsResult?: "lock" | "soft";
}

const NAV: NavItem[] = [
  { href: "/beranda", id: "Beranda", en: "Home", Icon: HomeIcon },
  { href: "/cek-risiko", id: "Cek risiko", en: "Check risk", Icon: ClipboardIcon },
  { href: "/hasil", id: "Hasil", en: "Result", Icon: ChartIcon, needsResult: "lock" },
  {
    href: "/tindak-lanjut",
    id: "Tindak lanjut",
    en: "Follow-up",
    Icon: CalendarIcon,
    needsResult: "soft",
  },
  {
    href: "/tentang-model",
    id: "Tentang model",
    en: "About model",
    Icon: InfoIcon,
  },
  { href: "/pengaturan", id: "Pengaturan", en: "Settings", Icon: GearIcon },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const t = useT();
  const { result } = useAssessment();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setCollapsed(window.localStorage.getItem("namaapp-sidebar") === "1");
  }, []);

  function toggleSidebar() {
    setCollapsed((current) => {
      const next = !current;
      window.localStorage.setItem("namaapp-sidebar", next ? "1" : "0");
      return next;
    });
  }

  // Halaman pembuka (landing) tampil penuh tanpa sidebar.
  if (pathname === "/") return <>{children}</>;

  return (
    <div className={`app${collapsed ? " collapsed" : ""}`}>
      <aside className="sidebar">
        <div className="sidebar-top">
          <Link href="/" className="brand" title={APP_NAME}>
            <HeartPulseIcon size={26} />
            <span>{APP_NAME}</span>
          </Link>
          <button
            type="button"
            className="collapse-btn"
            onClick={toggleSidebar}
            aria-label={
              collapsed
                ? t("Bentangkan sidebar", "Expand sidebar")
                : t("Ciutkan sidebar", "Collapse sidebar")
            }
            title={
              collapsed
                ? t("Bentangkan sidebar", "Expand sidebar")
                : t("Ciutkan sidebar", "Collapse sidebar")
            }
          >
            <PanelIcon />
          </button>
        </div>

        <nav className="nav" aria-label={t("Navigasi utama", "Main navigation")}>
          {NAV.map(({ href, id, en, Icon, needsResult }) => {
            const active =
              pathname.startsWith(href);
            const pending = !result && !active ? needsResult : undefined;
            const hint =
              pending === "lock"
                ? t("Isi cek risiko terlebih dahulu", "Complete the risk check first")
                : pending === "soft"
                ? t("Lebih bermanfaat setelah cek risiko", "More useful after the risk check")
                : undefined;
            return (
              <Link
                key={href}
                href={href}
                className={`nav-item${active ? " active" : ""}${pending ? " pending" : ""}`}
                aria-current={active ? "page" : undefined}
                aria-description={hint}
                title={hint ? `${t(id, en)} — ${hint}` : t(id, en)}
              >
                <Icon size={19} />
                <span>{t(id, en)}</span>
                {pending === "lock" && (
                  <span className="nav-lock" aria-hidden>
                    <LockIcon size={14} />
                  </span>
                )}
                {hint && <span className="nav-tip" role="tooltip">{hint}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-foot" title={t("Data tidak disimpan", "Data is not stored")}>
          <LockIcon size={18} />
          <span className="foot-text">
            <strong style={{ display: "block", color: "var(--lime)" }}>
              {t("Data tidak disimpan", "Data is not stored")}
            </strong>
            {t(
              "Data penilaian hanya ada di memori peramban dan hilang saat halaman dimuat ulang.",
              "Assessment data lives in browser memory only and is cleared on reload."
            )}
          </span>
        </div>
      </aside>

      {/* lingkaran warna di latar agar efek kaca terlihat */}
      <div className="app-bg" aria-hidden>
        <span className="blob blob-a" />
        <span className="blob blob-b" />
        <span className="blob blob-c" />
        <span className="blob blob-d" />
        <span className="blob blob-e" />
      </div>

      <main className="main">{children}</main>
    </div>
  );
}
