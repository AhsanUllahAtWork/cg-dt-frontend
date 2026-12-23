"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { DateRangePicker } from "@/components/common/date-range-picker";
import { getToday } from "@/utils/calendar-date";
import { DATE_PRESETS, findDatePreset, resolveDatePreset, type DatePreset, type DateRange } from "@/utils/date-presets";

interface ListDateFilterProps extends DateRange {
  onChange: (range: DateRange) => void;
}

/** List filters store concrete `from`/`to` dates, so a shared link always shows the same period. */
export function ListDateFilter({ from, to, onChange }: ListDateFilterProps) {
  const t = useTranslations("dateRange.presets");
  const [today] = useState(() => getToday());

  return (
    <DateRangePicker
      range={{ from, to }}
      presets={DATE_PRESETS.map((value) => ({ value, label: t(value) }))}
      activePreset={findDatePreset({ from, to }, today)}
      onSelectPreset={(preset) => onChange(resolveDatePreset(preset as DatePreset, today))}
      onApply={onChange}
      onClear={() => onChange({ from: undefined, to: undefined })}
    />
  );
}
