import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  error: { icon: AlertCircle, cls: "border-red-500/30 bg-red-500/10 text-danger", role: "alert" },
  success: { icon: CheckCircle2, cls: "border-emerald-500/30 bg-emerald-500/10 text-success", role: "status" },
  warning: { icon: Info, cls: "border-amber-500/30 bg-amber-500/10 text-warning", role: "alert" },
} as const;

/** Forma ostidagi xabar: xato, muvaffaqiyat yoki ogohlantirish */
export function Alert({ tone, title, children, className }: { tone: keyof typeof TONES; title?: string; children: React.ReactNode; className?: string }) {
  const { icon: Icon, cls, role } = TONES[tone];
  return (
    <div role={role} className={cn("flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed", cls, className)}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}
