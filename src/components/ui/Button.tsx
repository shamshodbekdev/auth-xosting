import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
}

/** Asosiy tugma (brend gradienti). loading — aylanuvchi belgi va bosib bo'lmaydi */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, loading, disabled, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-6 text-base font-semibold text-white shadow-lg shadow-primary-600/25 transition-all duration-200",
        "hover:-translate-y-px hover:shadow-xl hover:shadow-primary-600/35 active:translate-y-0",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-60",
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
);
Button.displayName = "Button";

/** Tugma ko'rinishidagi havola (masalan "Yangi parol bilan kirish") */
export const buttonClass =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-6 text-base font-semibold text-white shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-px hover:shadow-xl hover:shadow-primary-600/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background";
