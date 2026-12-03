"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Anonim tashrif statistikasi (admin panel → Statistika). Har sahifa ochilganda bitta yozuv:
 * sayt, sahifa yo'li, kelgan manba va tasodifiy tashrifchi ID (xosting.net, auth va my uchun
 * umumiy cookie). IP, hisob yoki URL parametrlari yuborilmaydi (faqat utm_source).
 */
const ENDPOINT = `${(process.env.NEXT_PUBLIC_API_URL || "https://api.xosting.net").replace(/\/+$/, "")}/api/v1/auth/analytics/collect`;
const VISITOR = "xv";
const SESSION = "xs";
const VISITOR_AGE = 400 * 24 * 3600; // ~13 oy
const SESSION_AGE = 30 * 60; // 30 daqiqa harakatsizlikdan keyin yangi sessiya

let firstView = true;

function randomId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function readCookie(name: string) {
  return document.cookie.match(new RegExp(`(?:^|; )${name}=([A-Za-z0-9-]+)`))?.[1] ?? "";
}

function writeCookie(name: string, value: string, maxAge: number) {
  const domain = location.hostname.endsWith("xosting.net") ? "; domain=.xosting.net" : "";
  document.cookie = `${name}=${value}; max-age=${maxAge}; path=/; samesite=lax; secure${domain}`;
}

export function Analytics({ site }: { site: "landing" | "auth" | "my" }) {
  const pathname = usePathname();

  useEffect(() => {
    if (navigator.webdriver) return; // avtomatlashtirilgan brauzerlar (testlar, botlar)
    const visitor = readCookie(VISITOR) || randomId();
    const session = readCookie(SESSION) || randomId();
    writeCookie(VISITOR, visitor, VISITOR_AGE);
    writeCookie(SESSION, session, SESSION_AGE);

    const utm = new URLSearchParams(location.search).get("utm_source");
    const body = JSON.stringify({
      site,
      path: location.pathname + (utm ? `?utm_source=${encodeURIComponent(utm.slice(0, 64))}` : ""),
      referrer: firstView ? document.referrer : "",
      visitor,
      session,
      lang: navigator.language,
    });
    firstView = false;

    try {
      if (navigator.sendBeacon?.(ENDPOINT, new Blob([body], { type: "text/plain" }))) return;
    } catch {
      /* fetch bilan urinamiz */
    }
    fetch(ENDPOINT, { method: "POST", body, keepalive: true, credentials: "omit", headers: { "Content-Type": "text/plain" } }).catch(() => undefined);
  }, [site, pathname]);

  return null;
}
