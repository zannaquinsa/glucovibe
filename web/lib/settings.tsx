"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Currency, Lang, Theme } from "./types";

const STORAGE_KEY = "namaapp-settings";

interface SettingsValue {
  lang: Lang;
  currency: Currency;
  theme: Theme;
  setLang: (value: Lang) => void;
  setCurrency: (value: Currency) => void;
  setTheme: (value: Theme) => void;
  reset: () => void;
  ready: boolean;
}

const SettingsContext = createContext<SettingsValue | null>(null);

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  const resolved =
    theme === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : theme;
  root.dataset.theme = resolved;
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("id");
  const [currency, setCurrency] = useState<Currency>("IDR");
  const [theme, setTheme] = useState<Theme>("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SettingsValue>;
        if (parsed.lang === "id" || parsed.lang === "en") setLang(parsed.lang);
        if (
          parsed.currency === "IDR" ||
          parsed.currency === "USD" ||
          parsed.currency === "CNY"
        ) {
          setCurrency(parsed.currency);
        }
        if (
          parsed.theme === "light" ||
          parsed.theme === "dark" ||
          parsed.theme === "system"
        ) {
          setTheme(parsed.theme);
        }
      }
    } catch {
      // ignore corrupted storage
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ lang, currency, theme })
    );
    applyTheme(theme);
    document.documentElement.lang = lang;
  }, [lang, currency, theme, ready]);

  useEffect(() => {
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyTheme("system");
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, [theme]);

  const reset = useCallback(() => {
    setLang("id");
    setCurrency("IDR");
    setTheme("light");
  }, []);

  const value = useMemo(
    () => ({
      lang,
      currency,
      theme,
      setLang,
      setCurrency,
      setTheme,
      reset,
      ready,
    }),
    [lang, currency, theme, reset, ready]
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

export function useSettings(): SettingsValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}

export function useT() {
  const { lang } = useSettings();
  return useCallback(
    (id: string, en: string) => (lang === "id" ? id : en),
    [lang]
  );
}
