import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: React.ReactNode;
  error?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(({ label, error, className, id, ...props }, ref) => (
  <div className={className}>
    <label htmlFor={id} className="group flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-fg-subtle">
      <span className="relative mt-0.5 flex h-5 w-5 shrink-0">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="peer absolute inset-0 h-5 w-5 cursor-pointer opacity-0"
          {...props}
        />
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 rounded-md border bg-panel transition-all peer-checked:border-transparent peer-checked:bg-primary-600 peer-focus-visible:ring-2 peer-focus-visible:ring-primary-500/50 group-hover:border-fg-faint",
            error ? "border-red-500/70" : "border-line-strong"
          )}
        />
        <Check aria-hidden="true" className="pointer-events-none relative m-auto h-3.5 w-3.5 scale-0 text-white transition-transform peer-checked:scale-100" strokeWidth={3} />
      </span>
      <span className="select-none">{label}</span>
    </label>
    {error && (
      <p id={`${id}-error`} className="mt-1.5 pl-8 text-sm text-danger">
        {error}
      </p>
    )}
  </div>
));
Checkbox.displayName = "Checkbox";
