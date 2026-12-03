"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button, buttonClass } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordStrength } from "@/components/ui/PasswordStrength";
import { usePrefs } from "@/context/PrefsContext";
import { ApiError } from "@/lib/api";
import { confirmPasswordReset, describeError, registerFieldErrors } from "@/lib/auth-service";
import { resetSchema, type ResetValues } from "@/lib/validation";

type ResetLink = { uid: string; token: string } | null | undefined;

export function ResetForm() {
  const { m } = usePrefs();
  // undefined: hali o'qilmagan; null: sahifa yaroqli havolasiz ochilgan
  const [link, setLink] = useState<ResetLink>(undefined);
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const schema = useMemo(() => resetSchema(m.validation), [m]);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({ resolver: zodResolver(schema), defaultValues: { password: "", confirmPassword: "" } });
  const password = useWatch({ control, name: "password" });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const uid = params.get("uid");
      const token = params.get("token");
      setLink(uid && token ? { uid, token } : null);
      // maxfiy token manzil satrida va tarixda qolmasin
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
        const fields = registerFieldErrors(error, m);
        if (fields.password) {
          setError("password", { message: fields.password }, { shouldFocus: true });
          return;
        }
        setLink(null);
        return;
      }
      setServerError(describeError(error, "other", m.errors));
    }
  };

  if (link === undefined) {
    return <Loader2 className="h-6 w-6 animate-spin text-fg-faint" role="status" aria-label={m.common.loading} />;
  }

  if (done) {
    return (
      <div>
        <Alert tone="success">{m.reset.done}</Alert>
        <Link href="/" className={`${buttonClass} mt-6`}>
          {m.reset.loginNew}
        </Link>
      </div>
    );
  }

  if (link === null) {
    return (
      <div>
        <Alert tone="warning">{m.reset.invalid}</Alert>
        <Link href="/forgot-password" className={`${buttonClass} mt-6`}>
          {m.reset.newLink}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Input
        id="password"
        type="password"
        label={m.reset.password}
        placeholder={m.register.passwordPlaceholder}
        autoComplete="new-password"
        autoFocus
        icon={<Lock className="h-5 w-5" />}
        error={errors.password?.message}
        aria-describedby="password-strength"
        footer={<PasswordStrength password={password} id="password-strength" />}
        {...register("password")}
      />
      <Input
        id="confirmPassword"
        type="password"
        label={m.reset.repeat}
        placeholder={m.register.confirmPlaceholder}
        autoComplete="new-password"
        icon={<Lock className="h-5 w-5" />}
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      {serverError && <Alert tone="error">{serverError}</Alert>}
      <Button type="submit" loading={isSubmitting}>
        {isSubmitting ? m.reset.submitting : m.reset.submit}
      </Button>
    </form>
  );
}
