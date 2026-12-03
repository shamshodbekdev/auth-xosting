"use client";

import { ChevronDown, Languages } from "lucide-react";
import { usePrefs } from "@/context/PrefsContext";
import { LOCALES, LOCALE_LABELS, isLocale } from "@/lib/messages";

/** Til tanlash: oddiy <select> — klaviatura, ekran o'quvchi va telefonda o'z-o'zidan qulay */
export function LanguageSelect() {
  const { locale, setLocale, m } = usePrefs();
  return (
    <label className="relative inline-flex h-10 items-center rounded-full border border-line bg-panel text-sm font-medium text-fg-muted transition-colors focus-within:ring-2 focus-within:ring-primary-500/50 hover:border-line-strong hover:text-fg">
      <span className="sr-only">{m.common.language}</span>
      <Languages className="pointer-events-none absolute left-3 h-4 w-4" aria-hidden="true" />
      <select
        value={locale}
        onChange={(e) => isLocale(e.target.value) && setLocale(e.target.value)}
        className="h-full cursor-pointer appearance-none rounded-full bg-transparent pl-9 pr-8 focus:outline-none"
      >
        {LOCALES.map((code) => (
          <option key={code} value={code} className="bg-surface text-fg">
            {LOCALE_LABELS[code].name}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4" aria-hidden="true" />
    </label>
  );
}
