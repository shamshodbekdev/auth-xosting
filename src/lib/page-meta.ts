import type { Metadata } from "next";
import { cookies } from "next/headers";
import { MESSAGES } from "./messages";
import { LANG_COOKIE, parseLocale } from "./prefs-shared";

/** Sahifa sarlavhasi tanlangan tilda (til cookie'dan) */
export async function pageMetadata(page: "login" | "register" | "forgot" | "reset"): Promise<Metadata> {
  const m = MESSAGES[parseLocale((await cookies()).get(LANG_COOKIE)?.value)];
  return { title: m.meta[page], description: m.shell.lead };
}
