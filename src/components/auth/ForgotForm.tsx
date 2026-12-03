"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Mail, MailCheck } from "lucide-react";
import { KeepNextLink } from "@/components/auth/KeepNextLink";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { usePrefs } from "@/context/PrefsContext";
import { describeError, requestPasswordReset } from "@/lib/auth-service";
import { forgotSchema, type ForgotValues } from "@/lib/validation";

export function ForgotForm() {
  const { m } = usePrefs();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const schema = useMemo(() => forgotSchema(m.validation), [m]);
  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({ resolver: zodResolver(schema), defaultValues: { email: "" } });

  // kursor birinchi maydonda (server chizgan sahifada autoFocus hydration'dan keyin ishlamaydi)
  useEffect(() => {
    setFocus("email");
  }, [setFocus]);

  const onSubmit = async ({ email }: ForgotValues) => {
    setServerError(null);
    try {
      await requestPasswordReset(email);
      setSentTo(email.trim().toLowerCase());
    } catch (error) {
      setServerError(describeError(error, "other", m.errors));
    }
  };

  const back = (
    <KeepNextLink
      href="/"
      className="mt-8 inline-flex items-center gap-2 rounded text-sm font-medium text-primary-400 transition-colors hover:text-primary-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {m.forgot.back}
    </KeepNextLink>
  );

  if (sentTo) {
    const [before, after] = m.forgot.sent.split("{email}");
    return (
      <div>
        <div role="status" className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-success">
            <MailCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-4 font-semibold text-fg">{m.forgot.sentTitle}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
            {before}
            <b className="break-all font-semibold text-fg">{sentTo}</b>
            {after}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSentTo(null)}
          className="mt-5 rounded text-sm text-fg-subtle underline-offset-4 hover:text-fg hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
        >
          {m.forgot.other}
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
          label={m.common.email}
          placeholder={m.common.emailPlaceholder}
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          icon={<Mail className="h-5 w-5" />}
          error={errors.email?.message}
          {...register("email")}
        />
        {serverError && <Alert tone="error">{serverError}</Alert>}
        <Button type="submit" loading={isSubmitting}>
          {isSubmitting ? m.forgot.submitting : m.forgot.submit}
        </Button>
      </form>
      {back}
    </>
  );
}

