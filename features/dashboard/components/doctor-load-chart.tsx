"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Bar, BarChart, LabelList, XAxis, YAxis } from "recharts";

import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { doctorDetailPath } from "@/config/application-paths";
import type { PatientsPerDoctor } from "@/features/dashboard/types/analytics";
import { useIsMobile } from "@/hooks/use-mobile";

const ROW_HEIGHT_PX = 32;

function truncate(label: string, maxLength: number): string {
  return label.length > maxLength ? `${label.slice(0, maxLength - 1)}…` : label;
}

export function DoctorLoadChart({ data }: { data: PatientsPerDoctor[] }) {
  const t = useTranslations("dashboard");
  const router = useRouter();
  const [isFirstDraw, setIsFirstDraw] = useState(true);
  const isMobile = useIsMobile();
  const config = { patientCount: { label: t("perDoctorTitle"), color: "var(--chart-1)" } } satisfies ChartConfig;
  const names = new Map(data.map((doctor) => [doctor.doctorId, doctor.name]));

  return (
    <>
      <ChartContainer
        config={config}
        className="aspect-auto w-full"
        style={{ height: data.length * ROW_HEIGHT_PX + 16 }}
      >
        <BarChart accessibilityLayer data={data} layout="vertical" margin={{ right: 32 }}>
          <XAxis type="number" hide allowDecimals={false} domain={[0, "dataMax"]} />
          <YAxis
            type="category"
            dataKey="doctorId"
            width={isMobile ? 100 : 150}
            interval={0}
            tickLine={false}
            axisLine={false}
            // A plain <text> keeps each name on one line; the default tick wraps long names.
            tick={({ x, y, payload }) => (
              <text x={x} y={y} dy={4} textAnchor="end" className="fill-muted-foreground">
                {truncate(names.get(String(payload.value)) ?? "", isMobile ? 13 : 22)}
              </text>
            )}
          />
          <ChartTooltip
            content={({ active, payload }) => {
              const doctor = payload?.[0]?.payload as PatientsPerDoctor | undefined;
              if (!active || !doctor) return null;
              return (
                <div className="max-w-64 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
                  <p className="font-medium break-words">{doctor.name}</p>
                  <p className="break-words text-muted-foreground">{doctor.hospital}</p>
                  <p>{t("patientCount", { count: doctor.patientCount })}</p>
                </div>
              );
            }}
          />
          <Bar
            dataKey="patientCount"
            isAnimationActive={isFirstDraw ? "auto" : false}
            animationDuration={500}
            onAnimationEnd={() => setIsFirstDraw(false)}
            fill="var(--color-patientCount)"
            radius={[0, 4, 4, 0]}
            barSize={18}
            className="cursor-pointer"
            onClick={(_entry, index) => router.push(doctorDetailPath(data[index].doctorId))}
          >
            <LabelList dataKey="patientCount" position="right" className="fill-foreground" />
          </Bar>
        </BarChart>
      </ChartContainer>
      {/* Keyboard and screen-reader route to the same data; becomes visible when focused. */}
      <ul className="sr-only focus-within:not-sr-only focus-within:mt-3">
        {data.map((doctor) => (
          <li key={doctor.doctorId}>
            <Link href={doctorDetailPath(doctor.doctorId)} className="text-sm underline underline-offset-2">
              {doctor.name} · {doctor.hospital} · {t("patientCount", { count: doctor.patientCount })}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
