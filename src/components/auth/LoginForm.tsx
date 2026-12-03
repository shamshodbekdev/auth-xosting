"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Mail } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { KeepNextLink } from "@/components/auth/KeepNextLink";
import { useAuth } from "@/context/AuthContext";
import { usePrefs } from "@/context/PrefsContext";
import { describeError } from "@/lib/auth-service";
import { loginSchema, type LoginValues } from "@/lib/validation";

export function LoginForm() {
  const { m } = usePrefs();
  const { login, status } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const schema = useMemo(() => loginSchema(m.validation), [m]);

  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", remember: false },
  });

  // kursor birinchi maydonda (server chizgan sahifada autoFocus hydration'dan keyin ishlamaydi)
  useEffect(() => {
    setFocus("email");
  }, [setFocus]);

  const onSubmit = async (values: LoginValues) => {
    setServerError(null);
    try {
      await login(values);
    } catch (error) {
      setServerError(describeError(error, "login", m.errors));
    }
  };

  const redirecting = status === "redirecting";

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Input
          id="email"
          type="email"
          label={m.common.email}
          placeholder={m.common.emailPlaceholder}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          icon={<Mail className="h-5 w-5" />}
          error={errors.email?.message}
          {...register("email")}
        />

        <div>
          <Input
            id="password"
            type="password"
            label={m.common.password}
            autoComplete="current-password"
            icon={<Lock className="h-5 w-5" />}
            error={errors.password?.message}
            {...register("password")}
          />
          <div className="mt-3 flex items-center justify-between gap-4">
            <Checkbox id="remember" label={m.login.remember} {...register("remember")} />
            <KeepNextLink
              href="/forgot-password"
              className="shrink-0 rounded text-sm font-medium text-primary-400 transition-colors hover:text-primary-300 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
            >
              {m.login.forgot}
            </KeepNextLink>
          </div>
        </div>

        {serverError && <Alert tone="error">{serverError}</Alert>}
        {redirecting && <Alert tone="success">{m.login.success}</Alert>}

        <Button type="submit" loading={isSubmitting || redirecting}>
          {isSubmitting ? m.login.submitting : m.login.submit}
        </Button>
      </form>

      <p className="mt-8 border-t border-line pt-6 text-center text-fg-subtle">
        {m.login.noAccount}{" "}
        <KeepNextLink href="/register" className="font-semibold text-primary-400 transition-colors hover:text-primary-300 hover:underline">
          {m.login.register}
        </KeepNextLink>
      </p>
    </>
  );
}

