"use client";

import { Moon, Sun } from "lucide-react";
import { usePrefs } from "@/context/PrefsContext";

export function ThemeToggle() {
  const { theme, setTheme, m } = usePrefs();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? m.common.toLight : m.common.toDark}
      title={dark ? m.common.toLight : m.common.toDark}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-panel text-fg-muted transition-colors hover:border-line-strong hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
    >
      {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  );
}
