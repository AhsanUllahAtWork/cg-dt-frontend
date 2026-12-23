import { useTranslations } from "next-intl";

import { AppLogo } from "@/components/shell/app-logo";
import { Skeleton } from "@/components/ui/skeleton";

/** Full-page branded placeholder shown while the session is verified; never shows dashboard chrome. */
export function AppSkeleton() {
  const t = useTranslations();

  return (
    <div
      role="status"
      aria-label={t("common.loading")}
      className="flex min-h-dvh flex-col items-center justify-center gap-4 p-4"
    >
      <div className="flex items-center gap-3">
        <AppLogo />
        <span className="text-lg font-semibold">{t("app.name")}</span>
      </div>
      <Skeleton className="h-2 w-48" />
    </div>
  );
}
