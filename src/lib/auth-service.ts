import { ApiError, CLIENT, NetworkError, apiRequest } from "@/lib/api";
import { DASHBOARD_URL, REDIRECT_ORIGINS } from "@/lib/config";
import { DEFAULT_LOCALE, type Locale, type Messages } from "@/lib/messages";
import type { LoginValues, RegisterValues } from "@/lib/validation";

/**
 * auth-service so'rovlari (API gateway orqali).
 * Refresh token HttpOnly cookie'da saqlanadi — JavaScript uni hech qachon ko'rmaydi.
 */

export interface SessionUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: "customer" | "staff" | "admin";
}

interface AccessResponse {
  access: string;
}

interface RegisterResponse {
  user: SessionUser;
  tokens: { access: string };
}

export async function login(values: LoginValues): Promise<string> {
  const { access } = await apiRequest<AccessResponse>("/api/v1/auth/token", {
    method: "POST",
    body: {
      email: values.email.trim().toLowerCase(),
      password: values.password,
      remember: values.remember,
      client: CLIENT,
    },
  });
  return access;
}

export async function register(values: RegisterValues): Promise<string> {
  const [firstName, ...rest] = values.fullName.trim().split(/\s+/);
  const { tokens } = await apiRequest<RegisterResponse>("/api/v1/auth/register", {
    method: "POST",
    body: {
      email: values.email.trim().toLowerCase(),
      password: values.password,
      first_name: firstName,
      last_name: rest.join(" "),
      phone: values.phone.trim(),
      client: CLIENT,
    },
  });
  return tokens.access;
}

/** Parolni tiklash havolasini emailga yuboradi (hisob bor-yo'qligini oshkor qilmaydi) */
export async function requestPasswordReset(email: string): Promise<void> {
  await apiRequest<void>("/api/v1/auth/password/reset", {
    method: "POST",
    body: { email: email.trim().toLowerCase() },
  });
}

/** Emaildagi havola orqali yangi parol o'rnatadi */
export async function confirmPasswordReset(uid: string, token: string, newPassword: string): Promise<void> {
  await apiRequest<void>("/api/v1/auth/password/reset/confirm", {
    method: "POST",
    body: { uid, token, new_password: newPassword },
  });
}

/** Mavjud sessiyani (cookie) tekshiradi. Sessiya bo'lmasa null qaytaradi. */
export async function restoreSession(): Promise<string | null> {
  try {
    const { access } = await apiRequest<AccessResponse>("/api/v1/auth/token/refresh", {
      method: "POST",
      body: { client: CLIENT },
    });
    return access;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) return null;
    throw error;
  }
}

/**
 * `?next=` faqat ruxsat etilgan manzillarga yo'naltiradi (open redirect himoyasi).
 * `next` bo'lmasa — kabinet, tanlangan tilda (my.xosting.net/en ...).
 */
export function resolveRedirect(next: string | null | undefined, locale: Locale = DEFAULT_LOCALE): string {
  if (next) {
    try {
      const target = new URL(next, DASHBOARD_URL);
      if (REDIRECT_ORIGINS.includes(target.origin)) return target.toString();
    } catch {
      /* noto'g'ri URL — standart manzilga */
    }
  }
  return locale === DEFAULT_LOCALE ? DASHBOARD_URL : `${DASHBOARD_URL}/${locale}`;
}

/** Foydalanuvchiga ko'rsatiladigan xato matni (tanlangan tilda) */
export function describeError(error: unknown, context: "login" | "register" | "other", e: Messages["errors"]): string {
  if (error instanceof NetworkError) return e.network;
  if (error instanceof ApiError) {
    if (error.status === 429) return e.tooMany;
    if (context === "login" && (error.status === 401 || error.status === 400)) return e.wrongCredentials;
    if (error.status === 403) return e.forbidden;
    if (error.status >= 500) return e.server;
  }
  return context === "login" ? e.loginFailed : context === "register" ? e.registerFailed : e.generic;
}

type FieldErrors = Partial<Record<"email" | "password" | "phone" | "fullName", string>>;

/** Ro'yxatdan o'tish / yangi paroldagi server xatolarini forma maydonlariga moslaydi */
export function registerFieldErrors(error: unknown, m: Messages): FieldErrors {
  if (!(error instanceof ApiError) || error.status !== 400) return {};
  const fields = error.fieldErrors;
  const out: FieldErrors = {};
  if (fields.email) {
    out.email = fields.email.some((msg) => msg.includes("already exists")) ? m.errors.emailExists : m.validation.emailInvalid;
  }
  // Django parol validatorlari: uzunlik, oddiy parol, faqat raqam, shaxsiy ma'lumotga o'xshash
  const passwordErrors = [...(fields.password ?? []), ...(fields.new_password ?? []), ...(fields.non_field_errors ?? [])];
  if (passwordErrors.length) {
    const text = passwordErrors.join(" ").toLowerCase();
    out.password = text.includes("too short")
      ? m.validation.passwordShort
      : text.includes("similar")
        ? m.errors.passwordSimilar
        : text.includes("numeric")
          ? m.errors.passwordNumeric
          : m.errors.passwordCommon;
  }
  if (fields.phone) out.phone = m.errors.phoneInvalid;
  if (fields.first_name || fields.last_name) out.fullName = m.validation.nameLong;
  return out;
}
