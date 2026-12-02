import { ApiError, CLIENT, NetworkError, apiRequest } from "@/lib/api";
import { DASHBOARD_URL, REDIRECT_ORIGINS } from "@/lib/config";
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

/** `?next=` faqat ruxsat etilgan manzillarga yo'naltiradi (open redirect himoyasi) */
export function resolveRedirect(next: string | null | undefined): string {
  if (next) {
    try {
      const target = new URL(next, DASHBOARD_URL);
      if (REDIRECT_ORIGINS.includes(target.origin)) return target.toString();
    } catch {
      /* noto'g'ri URL — standart manzilga */
    }
  }
  return DASHBOARD_URL;
}

/** Foydalanuvchiga ko'rsatiladigan xato matni */
export function describeError(error: unknown, context: "login" | "register"): string {
  if (error instanceof NetworkError) {
    return "Server bilan bog'lanib bo'lmadi. Internet aloqasini tekshirib, qayta urinib ko'ring.";
  }
  if (error instanceof ApiError) {
    if (error.status === 429) return "Juda ko'p urinish bo'ldi. Bir daqiqadan so'ng qayta urinib ko'ring.";
    if (context === "login" && (error.status === 401 || error.status === 400)) {
      return "Email yoki parol noto'g'ri.";
    }
    if (error.status === 403) return "Bu hisob bilan kirishga ruxsat berilmagan.";
    if (error.status >= 500) return "Serverda vaqtinchalik nosozlik. Birozdan so'ng qayta urinib ko'ring.";
  }
  return context === "login"
    ? "Kirishda xatolik yuz berdi. Qayta urinib ko'ring."
    : "Ro'yxatdan o'tishda xatolik yuz berdi. Qayta urinib ko'ring.";
}

/** Ro'yxatdan o'tishdagi maydon xatolarini forma maydonlariga moslaydi */
export function registerFieldErrors(error: unknown): Partial<Record<"email" | "password" | "phone" | "fullName", string>> {
  if (!(error instanceof ApiError) || error.status !== 400) return {};
  const fields = error.fieldErrors;
  const out: Partial<Record<"email" | "password" | "phone" | "fullName", string>> = {};
  if (fields.email) {
    out.email = fields.email.some((m) => m.includes("already exists"))
      ? "Bu email bilan hisob allaqachon mavjud"
      : "Email manzili noto'g'ri kiritilgan";
  }
  // Django parol validatorlari: uzunlik, oddiy parol, faqat raqam, shaxsiy ma'lumotga o'xshash
  const passwordErrors = [...(fields.password ?? []), ...(fields.non_field_errors ?? [])];
  if (passwordErrors.length) {
    const text = passwordErrors.join(" ").toLowerCase();
    out.password = text.includes("too short")
      ? "Parol kamida 10 ta belgidan iborat bo'lishi kerak"
      : text.includes("similar")
        ? "Parol ism yoki emailga juda o'xshash"
        : text.includes("numeric")
          ? "Parol faqat raqamlardan iborat bo'lmasligi kerak"
          : "Parol juda oddiy. Harflar, raqamlar va belgilarni aralashtiring";
  }
  if (fields.phone) out.phone = "Telefon raqami noto'g'ri";
  if (fields.first_name || fields.last_name) out.fullName = "Ism juda uzun kiritilgan";
  return out;
}
