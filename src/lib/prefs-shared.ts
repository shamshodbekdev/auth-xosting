/**
 * Mavzu va til tanlovi xosting.net saytlari orasida umumiy: .xosting.net domenidagi cookie.
 * my.xosting.net ham shu nomlarni ishlatadi (src/lib/shared-prefs.ts), shuning uchun kabinetda
 * tanlangan mavzu va til kirish sahifasida ham, aksincha ham saqlanadi.
 * Bu fayl serverda ham o'qiladi (layout), shuning uchun "use client" emas.
 */
import { DEFAULT_LOCALE, isLocale, type Locale } from "./messages";

export const THEME_COOKIE = "xosting-theme";
export const LANG_COOKIE = "xosting-lang";

export type Theme = "dark" | "light";
export const DEFAULT_THEME: Theme = "dark";
export const THEME_COLORS: Record<Theme, string> = { dark: "#080b12", light: "#f7f7f8" };

export const parseTheme = (value: string | undefined): Theme => (value === "light" ? "light" : DEFAULT_THEME);
export const parseLocale = (value: string | undefined): Locale => (isLocale(value) ? value : DEFAULT_LOCALE);
