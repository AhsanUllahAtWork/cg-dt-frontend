import { useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui/skeleton";

export function ListSkeleton() {
  const t = useTranslations("common");

  return (
    <div role="status" aria-label={t("loading")}>
      <div className="hidden flex-col gap-px overflow-hidden rounded-xl border xl:flex">
        {Array.from({ length: 11 }, (_, index) => (
          <Skeleton key={index} className="h-12 rounded-none" />
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:hidden">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-48 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
