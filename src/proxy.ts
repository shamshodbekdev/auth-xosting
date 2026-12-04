import { NextResponse, type NextRequest } from "next/server";
import { isLocale } from "@/lib/messages";
import { LANG_COOKIE } from "@/lib/prefs-shared";

/**
 * xosting.net havolalari tilni ?lang= bilan beradi (masalan /register?lang=en). Sahifa birinchi
 * chizilishidanoq shu tilda bo'lishi uchun til shu yerda cookie'ga yoziladi: layout uni
 * so'rovdan o'qiydi, brauzer esa keyingi tashriflar uchun saqlaydi.
 */
export function proxy(request: NextRequest) {
  const lang = request.nextUrl.searchParams.get("lang");
  if (!isLocale(lang) || request.cookies.get(LANG_COOKIE)?.value === lang) return NextResponse.next();

  request.cookies.set(LANG_COOKIE, lang);
  const response = NextResponse.next({ request: { headers: request.headers } });
  // nginx passes the public host; nextUrl inside the container says localhost
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "").split(":")[0];
  const shared = host === "xosting.net" || host.endsWith(".xosting.net");
  response.cookies.set(LANG_COOKIE, lang, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: shared,
    ...(shared ? { domain: ".xosting.net" } : {}),
  });
  return response;
}

export const config = {
  matcher: "/((?!_next|.*\\..*).*)",
};
