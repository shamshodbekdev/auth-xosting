"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowLeft, Loader2, Mail, MailCheck } from "lucide-react";
import { KeepNextLink } from "@/components/auth/KeepNextLink";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ApiError, NetworkError } from "@/lib/api";
import { requestPasswordReset } from "@/lib/auth-service";
import { forgotSchema, type ForgotValues } from "@/lib/validation";

export function ForgotForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema), defaultValues: { email: "" } });

  const onSubmit = async ({ email }: ForgotValues) => {
    setServerError(null);
    try {
      await requestPasswordReset(email);
      setSentTo(email.trim().toLowerCase());
    } catch (error) {
      setServerError(
        error instanceof ApiError && error.status === 429
          ? "Juda ko'p urinish bo'ldi. Bir daqiqadan so'ng qayta urinib ko'ring."
          : error instanceof NetworkError
            ? "Server bilan bog'lanib bo'lmadi. Internet aloqasini tekshiring."
            : "Xatolik yuz berdi. Qayta urinib ko'ring.",
      );
    }
  };

  const back = (
    <KeepNextLink
      href="/"
      className="mt-8 inline-flex items-center gap-2 text-sm text-primary-400 transition-colors hover:text-primary-100"
    >
      <ArrowLeft className="h-4 w-4" />
      Kirish sahifasiga qaytish
    </KeepNextLink>
  );

  if (sentTo) {
    return (
      <div role="status">
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4 text-emerald-200">
          <MailCheck className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="text-sm leading-relaxed">
            Agar <b className="text-white">{sentTo}</b> bilan hisob mavjud bo&apos;lsa, unga parolni tiklash havolasi
            yuborildi. Havola 1 soat amal qiladi. Xat kelmasa, «Spam» papkasini tekshiring.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSentTo(null)}
          className="mt-5 text-sm text-gray-400 underline-offset-4 hover:text-white hover:underline"
        >
          Boshqa email kiritish
        </button>
        <div>{back}</div>
      </div>
    );
  }

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Input
          id="email"
          type="email"
          label="Email"
          placeholder="sizning@email.uz"
          autoComplete="email"
          icon={<Mail className="h-5 w-5" />}
          error={errors.email?.message}
          {...register("email")}
        />
        {serverError && (
          <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <AlertCircle className="h-5 w-5 shrink-0" />
            {serverError}
          </div>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Yuborilmoqda...
            </>
          ) : (
            "Havolani yuborish"
          )}
        </Button>
      </form>
      {back}
    </>
  );
}
