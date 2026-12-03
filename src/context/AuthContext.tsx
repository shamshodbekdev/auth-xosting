"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePrefs } from "@/context/PrefsContext";
import type { Locale } from "@/lib/messages";
import {
  login as loginRequest,
  register as registerRequest,
  resolveRedirect,
  restoreSession,
} from "@/lib/auth-service";
import type { LoginValues, RegisterValues } from "@/lib/validation";

/** checking — cookie sessiyasi tekshirilmoqda; anonymous — kirilmagan; redirecting — kabinetga o'tilmoqda */
export type AuthStatus = "checking" | "anonymous" | "redirecting";

interface AuthContextValue {
  status: AuthStatus;
  login: (values: LoginValues) => Promise<void>;
  register: (values: RegisterValues) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Muvaffaqiyatli xabarni ko'rish uchun qisqa pauza, keyin kabinetga o'tish */
const REDIRECT_DELAY_MS = 600;

function nextParam(): string | null {
  return new URLSearchParams(window.location.search).get("next");
}

function goToDashboard(locale: Locale, delay = 0) {
  const target = resolveRedirect(nextParam(), locale);
  window.setTimeout(() => window.location.replace(target), delay);
}

/**
 * Global sessiya holati. Sahifa ochilganda mavjud sessiya (HttpOnly cookie)
 * tekshiriladi: foydalanuvchi allaqachon kirgan bo'lsa, to'g'ridan-to'g'ri
 * kabinetga yo'naltiriladi.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("checking");
  const { locale } = usePrefs();
  // tilni keyin almashtirsa ham kabinet shu tilda ochiladi
  const localeRef = useRef(locale);
  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  useEffect(() => {
    let cancelled = false;
    restoreSession()
      .then((access) => {
        if (cancelled) return;
        // Password reset pages stay usable even with a session in this browser
        if (access && !/^\/(forgot|reset)-password/.test(window.location.pathname)) {
          setStatus("redirecting");
          goToDashboard(localeRef.current);
        } else {
          setStatus("anonymous");
        }
      })
      .catch(() => !cancelled && setStatus("anonymous"));
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (values: LoginValues) => {
    await loginRequest(values);
    setStatus("redirecting");
    goToDashboard(localeRef.current, REDIRECT_DELAY_MS);
  }, []);

  const register = useCallback(async (values: RegisterValues) => {
    await registerRequest(values);
    setStatus("redirecting");
    goToDashboard(localeRef.current, REDIRECT_DELAY_MS);
  }, []);

  const value = useMemo(() => ({ status, login, register }), [status, login, register]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth faqat AuthProvider ichida ishlatiladi");
  return context;
}
