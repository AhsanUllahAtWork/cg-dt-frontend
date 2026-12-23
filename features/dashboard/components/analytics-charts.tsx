"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui/skeleton";
import { BarList } from "@/features/dashboard/components/bar-list";
import { ChartCard } from "@/features/dashboard/components/chart-card";
import type { Analytics } from "@/features/dashboard/types/analytics";

const GrowthChart = dynamic(
  () => import("@/features/dashboard/components/growth-chart").then((module) => module.GrowthChart),
  { ssr: false, loading: () => <Skeleton className="h-72 w-full" /> }
);
const DoctorLoadChart = dynamic(
  () => import("@/features/dashboard/components/doctor-load-chart").then((module) => module.DoctorLoadChart),
  { ssr: false, loading: () => <Skeleton className="h-80 w-full" /> }
);

export function AnalyticsCharts({ analytics }: { analytics: Analytics }) {
  const t = useTranslations("dashboard");
  const { dateStats, patientsPerDoctor, breakdowns } = analytics;
  const emptyLabel = t("noData");
  const hasGrowth = dateStats.some((stat) => stat.doctorsAdded > 0 || stat.patientsAdded > 0);

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <ChartCard
        title={t("growthTitle")}
        description={t("growthDescription")}
        emptyLabel={emptyLabel}
        isEmpty={!hasGrowth}
        className="xl:col-span-2"
      >
        <GrowthChart data={dateStats} />
      </ChartCard>
      <ChartCard
        title={t("perDoctorTitle")}
        description={t("perDoctorDescription")}
        emptyLabel={emptyLabel}
        isEmpty={patientsPerDoctor.length === 0}
        className="xl:col-span-2"
      >
        <DoctorLoadChart data={patientsPerDoctor} />
      </ChartCard>
      <ChartCard
        title={t("conditionTitle")}
        emptyLabel={emptyLabel}
        isEmpty={breakdowns.patientsByCondition.length === 0}
      >
        <BarList
          entries={breakdowns.patientsByCondition.map(({ condition, count }) => ({
            // The API names its catch-all bucket in English.
            label: condition === "Other" ? t("other") : condition,
            count,
          }))}
        />
      </ChartCard>
      <ChartCard
        title={t("specializationTitle")}
        emptyLabel={emptyLabel}
        isEmpty={breakdowns.doctorsBySpecialization.length === 0}
      >
        <BarList
          entries={breakdowns.doctorsBySpecialization.map(({ specialization, count }) => ({
            label: specialization,
            count,
          }))}
        />
      </ChartCard>
    </div>
  );
}
