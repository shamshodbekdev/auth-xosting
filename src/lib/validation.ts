import { z } from "zod";
import type { Messages } from "./messages";

/** Forma qoidalari tanlangan tildagi xabarlar bilan */
type V = Messages["validation"];

const emailField = (v: V) => z.string().trim().min(1, v.emailRequired).email(v.emailInvalid);
const newPassword = (v: V) => z.string().min(10, v.passwordShort).max(64, v.passwordLong);

export const loginSchema = (v: V) =>
  z.object({
    email: emailField(v),
    password: z.string().min(1, v.passwordRequired),
    remember: z.boolean(),
  });

export const registerSchema = (v: V) =>
  z
    .object({
      fullName: z.string().trim().min(3, v.nameShort).max(80, v.nameLong),
      email: emailField(v),
      phone: z.string().regex(/^\+998 \d{2} \d{3} \d{2} \d{2}$/, v.phoneIncomplete),
      password: newPassword(v),
      confirmPassword: z.string().min(1, v.confirmRequired),
      terms: z.boolean().refine((value) => value, v.termsRequired),
    })
    .refine((data) => data.password === data.confirmPassword, { path: ["confirmPassword"], message: v.mismatch });

export const forgotSchema = (v: V) => z.object({ email: emailField(v) });

export const resetSchema = (v: V) =>
  z
    .object({ password: newPassword(v), confirmPassword: z.string().min(1, v.confirmRequired) })
    .refine((data) => data.password === data.confirmPassword, { path: ["confirmPassword"], message: v.mismatch });

export type LoginValues = z.infer<ReturnType<typeof loginSchema>>;
export type RegisterValues = z.infer<ReturnType<typeof registerSchema>>;
export type ForgotValues = z.infer<ReturnType<typeof forgotSchema>>;
export type ResetValues = z.infer<ReturnType<typeof resetSchema>>;
