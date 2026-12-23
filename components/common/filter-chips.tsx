"use client";

import { XIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface FilterChip {
  key: string;
  label: string;
}

interface FilterChipsProps {
  chips: FilterChip[];
  onRemove: (key: string) => void;
  onReset: () => void;
}

export function FilterChips({ chips, onRemove, onReset }: FilterChipsProps) {
  const t = useTranslations("filters");
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t("active")}>
      {chips.map((chip) => (
        <Badge key={chip.key} variant="secondary" className="max-w-full gap-1 pr-0.5">
          <span className="truncate">{chip.label}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={t("remove", { label: chip.label })}
            onClick={() => onRemove(chip.key)}
          >
            <XIcon />
          </Button>
        </Badge>
      ))}
      <Button type="button" variant="link" size="sm" onClick={onReset}>
        {t("reset")}
      </Button>
    </div>
  );
}
