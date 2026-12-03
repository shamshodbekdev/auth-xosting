"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Headset, Rocket, ShieldCheck, Lock, MousePointerClick } from "lucide-react";
import { usePrefs } from "@/context/PrefsContext";
import { LanguageSelect } from "@/components/ui/LanguageSelect";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { Messages } from "@/lib/messages";

type Page = keyof Pick<Messages, "login" | "register" | "forgot" | "reset">;

const POINT_ICONS = [Rocket, ShieldCheck, MousePointerClick, Headset];
const SITE = "https://xosting.net";

export function AuthShell({ page, children }: { page: Page; children: React.ReactNode }) {
  const { m, t } = usePrefs();
  const reduce = useReducedMotion();
  const { title, subtitle } = m[page];

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* Chap tomon: brend va afzalliklar (katta ekranlarda) */}
      <aside className="relative hidden overflow-hidden border-r border-line bg-surface lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <AuroraBackground />

        <a href={SITE} className="relative z-10 inline-flex w-fit items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60">
          <Logo className="h-10" />
        </a>

        <div className="relative z-10 max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-xs font-medium uppercase tracking-wider text-fg-subtle">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            {m.shell.eyebrow}
          </p>
          <h2 className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight text-fg xl:text-5xl">
            {m.shell.headline} <span className="text-gradient">{m.shell.headlineAccent}</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-fg-subtle">{m.shell.lead}</p>

          <ul className="mt-10 grid gap-3 xl:grid-cols-2">
            {m.shell.points.map((point, i) => {
              const Icon = POINT_ICONS[i];
              return (
                <motion.li
                  key={point.title}
                  initial={reduce ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.08, duration: 0.45 }}
                  className="rounded-2xl border border-line bg-panel p-4 shadow-sm shadow-black/[0.02] backdrop-blur-sm"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500/15 text-primary-400">
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <p className="mt-3 font-semibold text-fg">{point.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-fg-subtle">{point.text}</p>
                </motion.li>
              );
            })}
          </ul>
        </div>

        <p className="relative z-10 flex items-center gap-2 text-sm text-fg-faint">
          <Lock className="h-4 w-4" aria-hidden="true" />
          {m.shell.secure}
        </p>
      </aside>

      {/* O'ng tomon: yuqori panel, forma, pastki havolalar */}
      <div className="relative flex min-h-dvh flex-col">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgb(59_130_246/0.14),transparent_70%)] lg:hidden" aria-hidden="true" />

        <header className="relative z-10 flex items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <a
            href={SITE}
            className="group inline-flex items-center gap-2 rounded-lg text-sm font-medium text-fg-subtle transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
            <span className="hidden sm:inline">{m.common.backToSite}</span>
            <Logo className="h-7 sm:hidden" />
          </a>
          <div className="flex items-center gap-2">
            <LanguageSelect />
            <ThemeToggle />
          </div>
        </header>

        <main className="relative z-10 flex flex-1 items-center justify-center px-5 pb-10 pt-4 sm:px-8">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="w-full max-w-[26rem]"
          >
            <h1 className="text-3xl font-bold tracking-tight text-fg sm:text-[2.125rem]">{title}</h1>
            <p className="mt-2 leading-relaxed text-fg-subtle">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </motion.div>
        </main>

        <footer className="relative z-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-5 pb-6 text-sm text-fg-faint sm:px-8">
          <span>{t(m.common.copyright, { year: new Date().getFullYear() })}</span>
          <a href={`${SITE}/terms`} className="transition-colors hover:text-fg">
            {m.common.terms}
          </a>
          <a href={`${SITE}/privacy`} className="transition-colors hover:text-fg">
            {m.common.privacy}
          </a>
          <a href="https://t.me/xosting_support" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-fg">
            {m.common.help}
          </a>
        </footer>
      </div>
    </div>
  );
}

/** Logotip: "xosting" yozuvi oq, yorug' mavzuda invert + hue-rotate bilan to'q bo'ladi (".net" ko'kligicha qoladi; kabinetdagi bilan bir xil) */
function Logo({ className }: { className?: string }) {
  return (
    <Image
      src="/logo-full.png"
      alt="xosting.net"
      width={600}
      height={130}
      priority
      className={`w-auto object-contain light:hue-rotate-180 light:invert ${className ?? ""}`}
    />
  );
}

function AuroraBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="animate-aurora absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-primary-600/30 blur-[120px] light:bg-primary-500/15" />
      <div
        className="animate-aurora absolute -bottom-32 right-[-6rem] h-[32rem] w-[32rem] rounded-full bg-accent-500/20 blur-[130px] light:bg-accent-400/15"
        style={{ animationDelay: "-6s", animationDirection: "alternate-reverse" }}
      />
      <div
        className="absolute inset-0 opacity-[0.04] light:opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
    </div>
  );
}
