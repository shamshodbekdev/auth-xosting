import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetForm } from "@/components/auth/ResetForm";

export const metadata: Metadata = {
  title: "Yangi parol — xosting.net",
  description: "xosting.net hisobingiz uchun yangi parol o'rnating.",
  robots: { index: false },
};

export default function ResetPasswordPage() {
  return (
    <AuthShell title="Yangi parol o'rnating" subtitle="Hisobingiz uchun yangi, ishonchli parol tanlang.">
      <ResetForm />
    </AuthShell>
  );
}
