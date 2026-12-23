"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { DateStat } from "@/features/dashboard/types/analytics";

/** Short series keep visible points, so a single date still draws something. */
const MAX_POINTS_WITH_DOTS = 31;

export function GrowthChart({ data }: { data: DateStat[] }) {
  const t = useTranslations("dashboard");
  const format = useFormatter();
  // Draws once; later refetches update in place.
  const [isFirstDraw, setIsFirstDraw] = useState(true);
  const config = {
    doctorsAdded: { label: t("seriesDoctors"), color: "var(--chart-2)" },
    patientsAdded: { label: t("seriesPatients"), color: "var(--chart-1)" },
  } satisfies ChartConfig;
  const formatDay = (date: string) => format.dateTime(new Date(date), { month: "short", day: "numeric" });
  const formatFullDay = (date: string) => format.dateTime(new Date(date), { dateStyle: "medium" });
  const dots = data.length <= MAX_POINTS_WITH_DOTS ? { r: 4, strokeWidth: 2 } : false;

  return (
    <>
      <ChartContainer config={config} className="aspect-auto h-72 w-full">
        <AreaChart accessibilityLayer data={data} margin={{ left: 0, right: 12, top: 8 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={formatDay}
            tickLine={false}
            axisLine={false}
            minTickGap={24}
            padding={{ left: 8, right: 8 }}
          />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} />
          <ChartTooltip content={<ChartTooltipContent labelFormatter={(label) => formatFullDay(String(label))} />} />
          <ChartLegend content={<ChartLegendContent />} />
          {(["patientsAdded", "doctorsAdded"] as const).map((key) => (
            <Area
              key={key}
              dataKey={key}
              type="monotone"
              stroke={`var(--color-${key})`}
              fill={`var(--color-${key})`}
              fillOpacity={0.12}
              strokeWidth={2}
              dot={dots}
              isAnimationActive={isFirstDraw ? "auto" : false}
              animationDuration={500}
              onAnimationEnd={() => setIsFirstDraw(false)}
            />
          ))}
        </AreaChart>
      </ChartContainer>
      <table className="sr-only">
        <caption>{t("growthTitle")}</caption>
        <thead>
          <tr>
            <th scope="col">{t("tableDate")}</th>
            <th scope="col">{t("seriesDoctors")}</th>
            <th scope="col">{t("seriesPatients")}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((stat) => (
            <tr key={stat.date}>
              <th scope="row">{formatFullDay(stat.date)}</th>
              <td>{stat.doctorsAdded}</td>
              <td>{stat.patientsAdded}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
