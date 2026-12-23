"use client";

import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

interface OptionSelectProps {
  value: string;
  options: SelectOption[];
  onValueChange: (value: string) => void;
  label: string;
  id?: string;
  className?: string;
  isInvalid?: boolean;
  describedBy?: string;
}

export function OptionSelect({
  value,
  options,
  onValueChange,
  label,
  id,
  className,
  isInvalid = false,
  describedBy,
}: OptionSelectProps) {
  return (
    <Select items={options} value={value} onValueChange={(next) => onValueChange(String(next ?? ""))}>
      <SelectTrigger
        id={id}
        aria-label={label}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy}
        className={cn("w-full min-w-0", className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        <SelectGroup>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              <span className="max-w-64 truncate">{option.label}</span>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
