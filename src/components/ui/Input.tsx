"use client";

import React, { useState } from "react";
import { Eye, EyeOff, ArrowBigUp } from "lucide-react";
import { usePrefs } from "@/context/PrefsContext";
import { cn } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
  error?: string;
  /** Maydon ostidagi qo'shimcha (masalan parol kuchi) */
  footer?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    { label, icon, error, footer, type = "text", id, className, onKeyUp, onKeyDown, onBlur, "aria-describedby": extraDescribedBy, ...props },
    ref
  ) => {
    const { m } = usePrefs();
    const [visible, setVisible] = useState(false);
    const [capsLock, setCapsLock] = useState(false);
    const isPassword = type === "password";
    const errorId = `${id}-error`;
    const capsId = `${id}-caps`;

    const readCaps = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (isPassword && typeof event.getModifierState === "function") setCapsLock(event.getModifierState("CapsLock"));
    };

    const describedBy = [error && errorId, isPassword && capsLock && capsId, extraDescribedBy].filter(Boolean).join(" ") || undefined;

    return (
      <div>
        <label htmlFor={id} className="mb-2 block text-sm font-medium text-fg-muted">
          {label}
        </label>

        <div className="relative">
          {icon && (
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-fg-faint" aria-hidden="true">
              {icon}
            </span>
          )}

          <input
            ref={ref}
            id={id}
            type={isPassword && visible ? "text" : type}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            onKeyDown={(e) => {
              readCaps(e);
              onKeyDown?.(e);
            }}
            onKeyUp={(e) => {
              readCaps(e);
              onKeyUp?.(e);
            }}
            onBlur={(e) => {
              setCapsLock(false);
              onBlur?.(e);
            }}
            className={cn(
              "h-12 w-full rounded-xl border bg-panel text-base text-fg shadow-sm shadow-black/[0.02] transition-colors placeholder:text-fg-faint/80 focus:outline-none focus:ring-2",
              icon ? "pl-12" : "pl-4",
              isPassword ? "pr-12" : "pr-4",
              error
                ? "border-red-500/60 focus:border-red-500/70 focus:ring-red-500/25"
                : "border-line-strong hover:border-fg-faint/60 focus:border-primary-500 focus:ring-primary-500/25",
              className
            )}
            {...props}
          />

          {isPassword && (
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              aria-label={visible ? m.common.hidePassword : m.common.showPassword}
              aria-pressed={visible}
              aria-controls={id}
              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-fg-faint transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
            >
              {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          )}
        </div>

        {isPassword && capsLock && (
          <p id={capsId} className="mt-1.5 flex items-center gap-1.5 text-sm text-warning">
            <ArrowBigUp className="h-4 w-4" aria-hidden="true" />
            {m.common.capsLock}
          </p>
        )}
        {error && (
          <p id={errorId} className="mt-1.5 text-sm text-danger">
            {error}
          </p>
        )}
        {footer}
      </div>
    );
  }
);
Input.displayName = "Input";
