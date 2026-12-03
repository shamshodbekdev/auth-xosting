"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail, Phone, User } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { PasswordStrength } from "@/components/ui/PasswordStrength";
import { KeepNextLink } from "@/components/auth/KeepNextLink";
import { useAuth } from "@/context/AuthContext";
import { usePrefs } from "@/context/PrefsContext";
import { describeError, registerFieldErrors } from "@/lib/auth-service";
import { formatUzPhone } from "@/lib/phone";
import { registerSchema, type RegisterValues } from "@/lib/validation";

const LINK = "font-medium text-primary-400 underline-offset-2 hover:underline";

/** "Men {terms} va {privacy} bilan roziman": so'z tartibi har tilda boshqacha */
function AgreeLabel() {
  const { m } = usePrefs();
  const parts = m.register.agree.split(/(\{terms\}|\{privacy\})/);
  return (
    <>
      {parts.map((part, i) =>
        part === "{terms}" ? (
          <a key={i} href="https://xosting.net/terms" target="_blank" rel="noopener noreferrer" className={LINK}>
            {m.register.termsLink}
          </a>
        ) : part === "{privacy}" ? (
          <a key={i} href="https://xosting.net/privacy" target="_blank" rel="noopener noreferrer" className={LINK}>
            {m.register.privacyLink}
          </a>
        ) : (
          part
        )
      )}
    </>
  );
}

export function RegisterForm() {
  const { m } = usePrefs();
  const { register: registerUser, status } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const schema = useMemo(() => registerSchema(m.validation), [m]);

  const {
    register,
    control,
    handleSubmit,
    setFocus,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: "", email: "", phone: "", password: "", confirmPassword: "", terms: false },
  });
  const password = useWatch({ control, name: "password" });

  // kursor birinchi maydonda (server chizgan sahifada autoFocus hydration'dan keyin ishlamaydi)
  useEffect(() => {
    setFocus("fullName");
  }, [setFocus]);

  const onSubmit = async (values: RegisterValues) => {
    setServerError(null);
    try {
      await registerUser(values);
    } catch (error) {
      const fieldErrors = registerFieldErrors(error, m);
      const entries = Object.entries(fieldErrors) as [keyof typeof fieldErrors, string][];
      entries.forEach(([field, message]) => setError(field, { type: "server", message }, { shouldFocus: true }));
      if (entries.length === 0) setServerError(describeError(error, "register", m.errors));
    }
  };

  const redirecting = status === "redirecting";

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Input
          id="fullName"
          label={m.register.fullName}
          placeholder={m.register.fullNamePlaceholder}
          autoComplete="name"
          icon={<User className="h-5 w-5" />}
          error={errors.fullName?.message}
          {...register("fullName")}
        />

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

        <Controller
          name="phone"
          control={control}
          render={({ field }) => (
            <Input
              id="phone"
              type="tel"
              inputMode="tel"
              label={m.register.phone}
              placeholder="+998 90 123 45 67"
              autoComplete="tel"
              icon={<Phone className="h-5 w-5" />}
              error={errors.phone?.message}
              name={field.name}
              ref={field.ref}
              onBlur={field.onBlur}
              value={field.value}
              onChange={(e) => field.onChange(formatUzPhone(e.target.value))}
              onFocus={() => {
                if (!field.value) field.onChange("+998 ");
              }}
            />
          )}
        />

        <Input
          id="password"
          type="password"
          label={m.common.password}
          placeholder={m.register.passwordPlaceholder}
          autoComplete="new-password"
          icon={<Lock className="h-5 w-5" />}
          error={errors.password?.message}
          aria-describedby="password-strength"
          footer={<PasswordStrength password={password} id="password-strength" />}
          {...register("password")}
        />

        <Input
          id="confirmPassword"
          type="password"
          label={m.register.confirm}
          placeholder={m.register.confirmPlaceholder}
          autoComplete="new-password"
          icon={<Lock className="h-5 w-5" />}
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <Checkbox id="terms" label={<AgreeLabel />} error={errors.terms?.message} {...register("terms")} />

        {serverError && <Alert tone="error">{serverError}</Alert>}
        {redirecting && <Alert tone="success">{m.register.success}</Alert>}

        <Button type="submit" loading={isSubmitting || redirecting}>
          {isSubmitting ? m.register.submitting : m.register.submit}
        </Button>
      </form>

      <p className="mt-8 border-t border-line pt-6 text-center text-fg-subtle">
        {m.register.haveAccount}{" "}
        <KeepNextLink href="/" className="font-semibold text-primary-400 transition-colors hover:text-primary-300 hover:underline">
          {m.register.login}
        </KeepNextLink>
      </p>
    </>
  );
}
