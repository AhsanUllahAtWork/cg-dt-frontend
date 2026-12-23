"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import type { DateRange as CalendarRange } from "react-day-picker";
import { enUS, es } from "react-day-picker/locale";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { useIsMobile } from "@/hooks/use-mobile";
import { fromCalendarDate, toCalendarDate } from "@/utils/calendar-date";
import type { DateRange } from "@/utils/date-presets";

export interface PresetOption {
  value: string;
  label: string;
}

const CALENDAR_LOCALES = { en: enUS, es };

interface DateRangePanelProps {
  range: DateRange;
  presets: PresetOption[];
  activePreset?: string;
  onSelectPreset: (preset: string) => void;
  onApply: (range: DateRange) => void;
  onClear: () => void;
}

/** Quick presets beside a range calendar; a custom range takes effect on "Apply". */
export function DateRangePanel({
  range,
  presets,
  activePreset,
  onSelectPreset,
  onApply,
  onClear,
}: DateRangePanelProps) {
  const t = useTranslations("dateRange");
  const locale = useLocale();
  const isMobile = useIsMobile();
  const [draft, setDraft] = useState<CalendarRange | undefined>(() =>
    range.from ? { from: toCalendarDate(range.from), to: range.to ? toCalendarDate(range.to) : undefined } : undefined
  );

  // With two months on screen, end on the selected month rather than showing an empty one after it.
  const [firstMonth] = useState(() => {
    const anchor = draft?.to ?? draft?.from ?? new Date();
    return new Date(anchor.getFullYear(), anchor.getMonth() - (isMobile ? 0 : 1));
  });

  const handleApply = () => {
    if (!draft?.from) return;
    const from = fromCalendarDate(draft.from);
    onApply({ from, to: draft.to ? fromCalendarDate(draft.to) : from });
  };

  return (
    <div className="flex flex-col items-stretch sm:flex-row">
      <div
        role="group"
        aria-label={t("presetsLabel")}
        className="grid grid-cols-2 gap-1 border-b p-2 sm:flex sm:flex-col sm:border-r sm:border-b-0"
      >
        {presets.map((preset) => (
          <Button
            key={preset.value}
            type="button"
            size="sm"
            variant={preset.value === activePreset ? "default" : "ghost"}
            aria-pressed={preset.value === activePreset}
            className="justify-start"
            onClick={() => onSelectPreset(preset.value)}
          >
            {preset.label}
          </Button>
        ))}
      </div>
      <div className="flex flex-col items-center">
        <Calendar
          mode="range"
          locale={CALENDAR_LOCALES[locale]}
          resetOnSelect
          selected={draft}
          onSelect={setDraft}
          defaultMonth={firstMonth}
          numberOfMonths={isMobile ? 1 : 2}
          captionLayout="dropdown"
          startMonth={new Date(2000, 0)}
          endMonth={new Date(new Date().getFullYear() + 1, 11)}
        />
        <div className="flex w-full justify-end gap-2 border-t p-2">
          <Button type="button" variant="ghost" size="sm" onClick={onClear}>
            {t("clear")}
          </Button>
          <Button type="button" size="sm" disabled={!draft?.from} onClick={handleApply}>
            {t("apply")}
          </Button>
        </div>
      </div>
    </div>
  );
}
