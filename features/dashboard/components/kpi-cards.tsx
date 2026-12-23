import { StethoscopeIcon, UserXIcon, UsersIcon, UsersRoundIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { AnimatedNumber } from "@/components/common/animated-number";
import { Card, CardContent } from "@/components/ui/card";
import type { Analytics } from "@/features/dashboard/types/analytics";

export function KpiCards({ summary }: { summary: Analytics["summary"] }) {
  const t = useTranslations("dashboard.kpi");
  const cards = [
    {
      key: "doctors",
      icon: StethoscopeIcon,
      value: summary.totalDoctors,
      hint: t("inRange", { count: summary.doctorsAddedInRange }),
    },
    {
      key: "patients",
      icon: UsersIcon,
      value: summary.totalPatients,
      hint: t("inRange", { count: summary.patientsAddedInRange }),
    },
    {
      key: "average",
      icon: UsersRoundIcon,
      value: summary.avgPatientsPerDoctor,
      hint: t("averageHint"),
    },
    {
      key: "unassigned",
      icon: UserXIcon,
      value: summary.doctorsWithoutPatients,
      hint: t("unassignedHint"),
    },
  ] as const;

  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ key, icon: Icon, value, hint }) => (
        <li key={key}>
          <Card size="sm">
            <CardContent className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
                <span>{t(key)}</span>
                <Icon aria-hidden className="size-4" />
              </div>
              <p className="text-3xl font-semibold tracking-tight">
                <AnimatedNumber value={value} />
              </p>
              <p className="text-xs text-muted-foreground">{hint}</p>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
