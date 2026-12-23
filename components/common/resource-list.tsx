"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import { SearchXIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { ListSkeleton } from "@/components/common/list-skeleton";
import { PaginationBar } from "@/components/common/pagination-bar";
import { QueryErrorState } from "@/components/common/query-error-state";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import type { Paginated } from "@/types/api";

interface ResourceListProps<T> {
  query: UseQueryResult<Paginated<T>>;
  resource: "Doctors" | "Patients";
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  emptyState: ReactNode;
  children: (items: T[]) => ReactNode;
}

/** Keeps loading, error, true-empty and no-match states distinct. */
export function ResourceList<T>({
  query,
  resource,
  hasActiveFilters,
  onResetFilters,
  onPageChange,
  onPageSizeChange,
  emptyState,
  children,
}: ResourceListProps<T>) {
  const t = useTranslations();
  const { data, error, isPending, isFetching, refetch } = query;

  if (isPending) return <ListSkeleton />;
  if (!data) return <QueryErrorState error={error} onRetry={() => refetch()} />;
  // A page past the end is being corrected; don't flash an empty state.
  if (data.items.length === 0 && data.meta.total > 0) return <ListSkeleton />;

  if (data.meta.total === 0) {
    if (!hasActiveFilters) return emptyState;
    return (
      <EmptyState
        icon={<SearchXIcon />}
        title={t("noResults.title")}
        description={t("noResults.body")}
        action={
          <Button type="button" variant="outline" onClick={onResetFilters}>
            {t("filters.clearAll")}
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {error && <QueryErrorState error={error} onRetry={() => refetch()} />}
      <div className="relative animate-fade-in">
        <p className="absolute -top-4 right-0 flex items-center gap-2 text-xs text-muted-foreground" aria-live="polite">
          {isFetching && (
            <>
              <Spinner className="size-3" />
              {t("common.updating")}
            </>
          )}
        </p>
        <div className={cn("transition-opacity", isFetching && "opacity-70")}>{children(data.items)}</div>
      </div>
      <PaginationBar
        meta={data.meta}
        resource={resource}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}
