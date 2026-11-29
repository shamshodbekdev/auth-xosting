/** Runtime configuration. NEXT_PUBLIC_* values are inlined at build time. */

const trimSlash = (value: string) => value.replace(/\/+$/, "");

/** API gateway origin, e.g. https://api.xosting.net */
export const API_URL = trimSlash(process.env.NEXT_PUBLIC_API_URL || "https://api.xosting.net");

/** Customer dashboard (my-xosting) — the default destination after signing in */
export const DASHBOARD_URL = trimSlash(process.env.NEXT_PUBLIC_DASHBOARD_URL || "https://my.xosting.net");

/** Origins a `?next=` parameter may point to (protects against open redirects) */
export const REDIRECT_ORIGINS: string[] = [
  DASHBOARD_URL,
  "https://xosting.net",
  "https://my.xosting.net",
  ...(process.env.NEXT_PUBLIC_REDIRECT_ORIGINS || "")
    .split(",")
    .map((origin) => trimSlash(origin.trim()))
    .filter(Boolean),
].map((url) => new URL(url).origin);
