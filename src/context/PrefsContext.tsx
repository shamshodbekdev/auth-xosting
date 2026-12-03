"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { LOCALE_LABELS, MESSAGES, format, isLocale, type Locale, type Messages } from "@/lib/messages";
import { LANG_COOKIE, THEME_COLORS, THEME_COOKIE, type Theme } from "@/lib/prefs-shared";

interface PrefsValue {
  locale: Locale;
  theme: Theme;
  m: Messages;
  t: typeof format;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: Theme) => void;
}

const PrefsContext = createContext<PrefsValue | null>(null);

function writeCookie(name: string, value: string) {
  const host = window.location.hostname;
  const domain = host === "xosting.net" || host.endsWith(".xosting.net") ? "; domain=.xosting.net" : "";
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; samesite=lax${domain}${secure}`;
}

/**
 * Til va mavzu: boshlang'ich qiymat serverda cookie'dan o'qiladi (layout), shuning uchun
 * sahifa birinchi chizilishidanoq to'g'ri tilda va rangda bo'ladi. ?lang=en kabi havola tilni
 * almashtiradi va eslab qoladi.
 */
export function PrefsProvider({
  initialLocale,
  initialTheme,
  children,
}: {
  initialLocale: Locale;
  initialTheme: Theme;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [theme, setThemeState] = useState<Theme>(initialTheme);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = LOCALE_LABELS[next].html;
    writeCookie(LANG_COOKIE, next);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    const root = document.documentElement;
    root.setAttribute("data-theme-transition", "");
    root.setAttribute("data-theme", next);
    root.style.colorScheme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[next]);
    window.setTimeout(() => root.removeAttribute("data-theme-transition"), 320);
    setThemeState(next);
    writeCookie(THEME_COOKIE, next);
  }, []);

  useEffect(() => {
    const lang = new URLSearchParams(window.location.search).get("lang");
    if (isLocale(lang) && lang !== locale) {
      const timer = window.setTimeout(() => setLocale(lang), 0);
      return () => window.clearTimeout(timer);
    }
  }, [locale, setLocale]);

  // sarlavha (brauzer yorlig'i) ham tanlangan tilda
  useEffect(() => {
    const page = window.location.pathname.replace(/\/+$/, "");
    const key = page === "/register" ? "register" : page === "/forgot-password" ? "forgot" : page === "/reset-password" ? "reset" : "login";
    document.title = MESSAGES[locale].meta[key];
  }, [locale]);

  const value = useMemo(
    () => ({ locale, theme, m: MESSAGES[locale], t: format, setLocale, setTheme }),
    [locale, theme, setLocale, setTheme]
  );
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const context = useContext(PrefsContext);
  if (!context) throw new Error("usePrefs faqat PrefsProvider ichida ishlatiladi");
  return context;
}
