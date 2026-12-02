import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotForm } from "@/components/auth/ForgotForm";

export const metadata: Metadata = {
  title: "Parolni tiklash — xosting.net",
  description: "xosting.net hisobingiz parolini email orqali tiklang.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Parolni tiklash" subtitle="Hisobingiz emailini kiriting — yangi parol o'rnatish havolasini yuboramiz.">
      <ForgotForm />
    </AuthShell>
  );
}
