import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { AppLogo } from "@/components/shell/app-logo";
import { LanguageMenu } from "@/components/shell/language-menu";
import { ThemeMenu } from "@/components/shell/theme-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { LoginForm } from "@/features/auth/components/login-form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("auth"))("title") };
}

export default async function LoginPage() {
  const t = await getTranslations();

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
        <p className="text-lg font-semibold">{t("app.name")}</p>
        <div className="flex max-w-md flex-col gap-3">
          <p className="text-3xl font-semibold tracking-tight text-balance">{t("auth.heroTitle")}</p>
          <p className="opacity-90">{t("auth.heroBody")}</p>
        </div>
        <p className="text-sm opacity-80">{t("app.tagline")}</p>
      </section>
      <section className="relative flex items-center justify-center p-4">
        <div className="absolute top-4 right-4 flex gap-1">
          <LanguageMenu />
          <ThemeMenu />
        </div>
        <div className="flex w-full max-w-sm flex-col gap-6">
          <div className="flex items-center gap-3 lg:hidden">
            <AppLogo />
            <span className="font-semibold">{t("app.name")}</span>
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight">{t("auth.title")}</h1>
            <p className="text-sm text-muted-foreground">{t("auth.subtitle")}</p>
          </div>
          <Suspense fallback={<Skeleton className="h-60 w-full" />}>
            <LoginForm />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
