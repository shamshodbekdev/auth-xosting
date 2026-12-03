"use client";

import { usePrefs } from "@/context/PrefsContext";
import { cn } from "@/lib/utils";

/**
 * Parol kuchi (0-4): uzunlik va belgi turlari. Server (Django validatorlari) yakuniy so'zni
 * aytadi; bu faqat yozish paytida yo'l-yo'riq.
 */
export function passwordScore(password: string): number {
  if (!password) return 0;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(password)).length;
  let score = password.length >= 10 ? 1 : 0;
  if (password.length >= 10 && kinds >= 2) score++;
  if (password.length >= 12 && kinds >= 3) score++;
  if (password.length >= 14 && kinds >= 3) score++;
  if (/^(.)\1+$/.test(password) || /^\d+$/.test(password)) score = Math.min(score, 1);
  return score;
}

const BAR = ["bg-red-500", "bg-red-500", "bg-amber-500", "bg-emerald-500", "bg-emerald-500"];
const TEXT = ["text-danger", "text-danger", "text-warning", "text-success", "text-success"];

export function PasswordStrength({ password, id }: { password: string; id: string }) {
  const { m } = usePrefs();
  if (!password) return null;
  const score = passwordScore(password);
  return (
    <div id={id} className="mt-2" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors", i < Math.max(score, 1) ? BAR[score] : "bg-line-strong")} />
        ))}
      </div>
      <p className="mt-1.5 flex justify-between gap-3 text-xs">
        <span className={cn("font-medium", TEXT[score])}>
          {m.strength.label}: {m.strength.levels[score]}
        </span>
        {score < 3 && <span className="text-fg-faint">{m.strength.hint}</span>}
      </p>
    </div>
  );
}
