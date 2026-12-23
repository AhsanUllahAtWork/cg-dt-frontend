"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { PageHeader } from "@/components/common/page-header";
import { QueryErrorState } from "@/components/common/query-error-state";
import { Spinner } from "@/components/ui/spinner";
import { AnalyticsCharts } from "@/features/dashboard/components/analytics-charts";
import { AnalyticsToolbar } from "@/features/dashboard/components/analytics-toolbar";
import { DashboardSkeleton } from "@/features/dashboard/components/dashboard-skeleton";
import { KpiCards } from "@/features/dashboard/components/kpi-cards";
import { useAnalytics } from "@/features/dashboard/services/analytics-queries";
import { parseAnalyticsParams, toAnalyticsQuery } from "@/features/dashboard/utils/analytics-params";
import { useUrlState } from "@/hooks/use-url-state";
import { cn } from "@/lib/utils";
import { getToday } from "@/utils/calendar-date";

function readClock() {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return { timeZone, today: getToday(timeZone) };
}

export function DashboardView() {
  const t = useTranslations();
  const { searchParams, setParams } = useUrlState();
  const [clock] = useState(readClock);
  const filters = parseAnalyticsParams(searchParams);
  const { params, isReady, isGranularityAdjusted } = toAnalyticsQuery(filters, clock);
  const { data, error, isFetching, refetch } = useAnalytics(params, { isEnabled: isReady });

  return (
    <>
      <PageHeader
        title={t("dashboard.title")}
        actions={
          isFetching && (
            <span role="status" className="flex items-center gap-2 text-xs text-muted-foreground">
              <Spinner className="size-3" />
              {t("common.updating")}
            </span>
          )
        }
      />
      <AnalyticsToolbar filters={filters} range={{ from: params.from, to: params.to }} onChange={setParams} />
      {isGranularityAdjusted && <p className="text-sm text-muted-foreground">{t("dashboard.granularityAdjusted")}</p>}
      {!isReady && <p className="text-sm text-muted-foreground">{t("dashboard.customIncomplete")}</p>}
      {error && <QueryErrorState error={error} onRetry={() => refetch()} />}
      {data ? (
        <div className={cn("flex animate-fade-in flex-col gap-4 transition-opacity", isFetching && "opacity-70")}>
          <KpiCards summary={data.summary} />
          <AnalyticsCharts analytics={data} />
        </div>
      ) : (
        isReady && !error && <DashboardSkeleton />
      )}
    </>
  );
}
