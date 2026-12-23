"use client";

import { useTranslations } from "next-intl";

import { DateRangePicker } from "@/components/common/date-range-picker";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { GRANULARITIES, RANGE_PRESETS, type AnalyticsFilters } from "@/features/dashboard/utils/analytics-params";
import type { DateRange } from "@/utils/date-presets";

interface AnalyticsToolbarProps {
  filters: AnalyticsFilters;
  /** The dates currently requested, whether they came from a preset or the calendar. */
  range: DateRange;
  onChange: (updates: Record<string, string | undefined>) => void;
}

export function AnalyticsToolbar({ filters, range, onChange }: AnalyticsToolbarProps) {
  const t = useTranslations("dashboard");
  const tPresets = useTranslations("dateRange.presets");
  const selectPreset = (preset?: string) => onChange({ range: preset, from: undefined, to: undefined });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <DateRangePicker
          range={range}
          presets={RANGE_PRESETS.map((value) => ({ value, label: tPresets(value) }))}
          activePreset={filters.range === "custom" ? undefined : filters.range}
          onSelectPreset={selectPreset}
          onApply={({ from, to }) => onChange({ range: "custom", from, to })}
          onClear={() => selectPreset(undefined)}
        />
        <ToggleGroup
          variant="outline"
          aria-label={t("granularityLabel")}
          value={[filters.granularity]}
          onValueChange={([granularity]) => granularity && onChange({ granularity: String(granularity) })}
        >
          {GRANULARITIES.map((value) => (
            <ToggleGroupItem
              key={value}
              value={value}
              className="aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary"
            >
              {t(`granularity.${value}`)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    </div>
  );
}
