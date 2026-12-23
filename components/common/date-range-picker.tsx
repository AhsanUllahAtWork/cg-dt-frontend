"use client";

import { CalendarIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useFormatter, useTranslations } from "next-intl";
import { useId, useState } from "react";

import type { PresetOption } from "@/components/common/date-range-panel";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsMobile } from "@/hooks/use-mobile";
import { isInvertedRange } from "@/lib/url/search-params";
import type { DateRange } from "@/utils/date-presets";

const DateRangePanel = dynamic(
  () => import("@/components/common/date-range-panel").then((module) => module.DateRangePanel),
  { loading: () => <Skeleton className="h-80 w-72" /> }
);

interface DateRangePickerProps {
  range: DateRange;
  presets: PresetOption[];
  activePreset?: string;
  onSelectPreset: (preset: string) => void;
  onApply: (range: DateRange) => void;
  onClear: () => void;
}

export function DateRangePicker({
  range,
  presets,
  activePreset,
  onSelectPreset,
  onApply,
  onClear,
}: DateRangePickerProps) {
  const t = useTranslations("dateRange");
  const tFilters = useTranslations("filters");
  const format = useFormatter();
  const errorId = useId();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);
  const { from, to } = range;
  const isInverted = isInvertedRange(from, to);
  const formatDay = (day: string) => format.dateTime(new Date(day), { dateStyle: "medium" });

  const getLabel = () => {
    const preset = presets.find((option) => option.value === activePreset);
    if (preset) return preset.label;
    if (from && to) return t("between", { from: formatDay(from), to: formatDay(to) });
    if (from) return tFilters("chipFrom", { value: formatDay(from) });
    if (to) return tFilters("chipTo", { value: formatDay(to) });
    return t("any");
  };
  const close = () => setIsOpen(false);

  const trigger = (
    <Button
      type="button"
      variant="outline"
      className="w-full justify-start font-normal sm:w-64"
      aria-label={t("trigger", { value: getLabel() })}
      aria-describedby={isInverted ? errorId : undefined}
    />
  );
  const triggerContent = (
    <>
      <CalendarIcon data-icon="inline-start" />
      <span className="truncate">{getLabel()}</span>
    </>
  );
  const panel = (
    <DateRangePanel
      range={range}
      presets={presets}
      activePreset={activePreset}
      onSelectPreset={(preset) => {
        onSelectPreset(preset);
        close();
      }}
      onApply={(next) => {
        onApply(next);
        close();
      }}
      onClear={() => {
        onClear();
        close();
      }}
    />
  );

  return (
    <div className="flex min-w-0 flex-col gap-1">
      {isMobile ? (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger render={trigger}>{triggerContent}</SheetTrigger>
          <SheetContent side="bottom" className="max-h-[90dvh] overflow-y-auto">
            <SheetHeader>
              <SheetTitle>{t("title")}</SheetTitle>
            </SheetHeader>
            {panel}
          </SheetContent>
        </Sheet>
      ) : (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger render={trigger}>{triggerContent}</PopoverTrigger>
          <PopoverContent align="start" className="max-h-(--available-height) w-auto overflow-auto p-0">
            {panel}
          </PopoverContent>
        </Popover>
      )}
      {isInverted && (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {tFilters("invertedRange")}
        </p>
      )}
    </div>
  );
}
