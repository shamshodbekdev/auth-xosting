"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ApiError, NetworkError } from "@/lib/api";
import { confirmPasswordReset, registerFieldErrors } from "@/lib/auth-service";
import { resetSchema, type ResetValues } from "@/lib/validation";

type Link_ = { uid: string; token: string } | null | undefined;

export function ResetForm() {
  // undefined: not read yet; null: the page was opened without a valid link
  const [link, setLink] = useState<Link_>(undefined);
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({ resolver: zodResolver(resetSchema), defaultValues: { password: "", confirmPassword: "" } });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const uid = params.get("uid");
      const token = params.get("token");
      setLink(uid && token ? { uid, token } : null);
      // keep the secret out of the address bar and history
      if (uid && token) window.history.replaceState(null, "", window.location.pathname);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const onSubmit = async (values: ResetValues) => {
    if (!link) return;
    setServerError(null);
    try {
      await confirmPasswordReset(link.uid, link.token, values.password);
      setDone(true);
    } catch (error) {
      if (error instanceof ApiError && error.status === 400) {
        const fields = registerFieldErrors(error);
        if (fields.password) {
          setError("password", { message: fields.password });
          return;
        }
        setLink(null);
        return;
      }
      setServerError(
        error instanceof ApiError && error.status === 429
          ? "Juda ko'p urinish bo'ldi. Bir daqiqadan so'ng qayta urinib ko'ring."
          : error instanceof NetworkError
            ? "Server bilan bog'lanib bo'lmadi. Internet aloqasini tekshiring."
            : "Xatolik yuz berdi. Qayta urinib ko'ring.",
      );
    }
  };

  if (link === undefined) return <Loader2 className="h-6 w-6 animate-spin text-gray-500" aria-label="Yuklanmoqda" />;

  if (done) {
    return (
      <div role="status">
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4 text-sm text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          Yangi parol o&apos;rnatildi. Xavfsizlik uchun barcha qurilmalardagi sessiyalar yopildi.
        </div>
        <Link href="/" className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary-600 font-semibold text-white transition hover:bg-primary-500">
          Yangi parol bilan kirish
        </Link>
      </div>
    );
  }

  if (link === null) {
    return (
      <div role="alert">
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-5 py-4 text-sm text-amber-100">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          Havola noto&apos;g&apos;ri yoki muddati o&apos;tgan (havola 1 soat va faqat bir marta amal qiladi). Yangi havola so&apos;rang.
        </div>
        <Link href="/forgot-password" className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary-600 font-semibold text-white transition hover:bg-primary-500">
          Yangi havola olish
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Input
        id="password"
        type="password"
        label="Yangi parol"
        placeholder="Kamida 10 ta belgi"
        autoComplete="new-password"
        icon={<Lock className="h-5 w-5" />}
        error={errors.password?.message}
        {...register("password")}
      />
      <Input
        id="confirmPassword"
        type="password"
        label="Parolni takrorlang"
        placeholder="••••••••"
        autoComplete="new-password"
        icon={<Lock className="h-5 w-5" />}
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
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
            Saqlanmoqda...
          </>
        ) : (
          "Parolni saqlash"
        )}
      </Button>
    </form>
  );
}
