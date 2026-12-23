"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";

import { TextField } from "@/components/common/text-field";
import { useFieldErrorMessage } from "@/components/common/use-field-error-message";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { environment } from "@/config/environment";
import { DemoCredentials } from "@/features/auth/components/demo-credentials";
import { loginSchema, type LoginInput } from "@/features/auth/schemas/login-schema";
import { useLogin } from "@/features/auth/services/auth-queries";
import { ApiError } from "@/lib/api-client/api-error";
import { sanitizeRedirectPath } from "@/lib/url/safe-redirect";

export function LoginForm() {
  const t = useTranslations();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const login = useLogin();
  const passwordId = useId();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const { register, handleSubmit, setValue, formState } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const passwordError = useFieldErrorMessage(formState.errors.password);
  const isBusy = login.isPending || login.isSuccess;

  const handleLogin = handleSubmit((values) => {
    if (isBusy) return;
    login.mutate(values, {
      onSuccess: () => {
        queryClient.clear();
        router.replace(sanitizeRedirectPath(searchParams.get("redirect")));
      },
    });
  });

  const getFailureMessage = (error: unknown) => {
    const status = error instanceof ApiError ? error.status : 0;
    if (status === 401) return t("auth.invalidCredentials");
    if (status === 429) return t("auth.rateLimited");
    return status === 0 ? t("errors.network") : t("errors.server", { status });
  };

  const notice = login.isError
    ? getFailureMessage(login.error)
    : searchParams.get("reason") === "expired"
      ? t("auth.sessionExpired")
      : null;

  return (
    <form noValidate onSubmit={handleLogin}>
      <FieldGroup>
        {notice && (
          <Alert variant="destructive">
            <AlertDescription>{notice}</AlertDescription>
          </Alert>
        )}
        <TextField
          label={t("auth.email")}
          type="email"
          autoComplete="username"
          error={formState.errors.email}
          {...register("email")}
        />
        <Field data-invalid={Boolean(passwordError) || undefined}>
          <FieldLabel htmlFor={passwordId}>{t("auth.password")}</FieldLabel>
          <InputGroup>
            <InputGroupInput
              id={passwordId}
              type={isPasswordVisible ? "text" : "password"}
              autoComplete="current-password"
              aria-invalid={Boolean(passwordError) || undefined}
              aria-describedby={passwordError ? `${passwordId}-error` : undefined}
              {...register("password")}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                aria-label={isPasswordVisible ? t("auth.hidePassword") : t("auth.showPassword")}
                onClick={() => setIsPasswordVisible((isVisible) => !isVisible)}
              >
                {isPasswordVisible ? <EyeOffIcon /> : <EyeIcon />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {passwordError && <FieldError id={`${passwordId}-error`}>{passwordError}</FieldError>}
        </Field>
        <Button type="submit" size="lg" disabled={isBusy}>
          {isBusy && <Spinner data-icon="inline-start" />}
          {isBusy ? t("auth.submitting") : t("auth.submit")}
        </Button>
        {environment.shouldShowDemoCredentials === "true" && (
          <DemoCredentials
            onUse={({ email, password }) => {
              setValue("email", email, { shouldValidate: true });
              setValue("password", password, { shouldValidate: true });
            }}
          />
        )}
      </FieldGroup>
    </form>
  );
}
