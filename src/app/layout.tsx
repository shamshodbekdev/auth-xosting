import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { cookies } from "next/headers";
import { AuthProvider } from "@/context/AuthContext";
import { PrefsProvider } from "@/context/PrefsContext";
import { Analytics } from "@/components/analytics/Analytics";
import { LOCALE_LABELS } from "@/lib/messages";
import { LANG_COOKIE, THEME_COLORS, THEME_COOKIE, parseLocale, parseTheme } from "@/lib/prefs-shared";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://auth.xosting.net"),
  title: "Kirish — xosting.net",
  description: "xosting.net mijozlar paneliga kirish yoki ro'yxatdan o'tish.",
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/logo.png", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  robots: { index: false, follow: false },
};

export async function generateViewport(): Promise<Viewport> {
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);
  return { themeColor: THEME_COLORS[theme], colorScheme: theme };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // kabinetda (my.xosting.net) yoki shu yerda tanlangan til va mavzu: .xosting.net cookie
  const store = await cookies();
  const locale = parseLocale(store.get(LANG_COOKIE)?.value);
  const theme = parseTheme(store.get(THEME_COOKIE)?.value);

  return (
    <html lang={LOCALE_LABELS[locale].html} data-theme={theme} className={`${inter.variable} scroll-smooth`}>
      <body className="bg-background text-fg antialiased selection:bg-primary-500/30">
        <PrefsProvider initialLocale={locale} initialTheme={theme}>
          <AuthProvider>{children}</AuthProvider>
        </PrefsProvider>
        <Analytics site="auth" />
      </body>
    </html>
  );
}
