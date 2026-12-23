import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { APPLICATION_PATHS } from "@/config/application-paths";

export default async function NotFound() {
  const t = await getTranslations("errors");

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 p-4 text-center">
      <h1 className="text-2xl font-semibold">{t("notFoundTitle")}</h1>
      <p className="text-muted-foreground">{t("notFoundBody")}</p>
      <Link href={APPLICATION_PATHS.dashboard} className="underline underline-offset-2">
        {t("backHome")}
      </Link>
    </main>
  );
}
