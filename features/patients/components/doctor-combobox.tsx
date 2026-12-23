"use client";

import { useTranslations } from "next-intl";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import type { DoctorSummary } from "@/types/domain";

interface DoctorComboboxProps {
  id: string;
  doctors: DoctorSummary[];
  value: string;
  onChange: (doctorId: string) => void;
  isInvalid: boolean;
  describedBy?: string;
}

/** Searchable doctor selector. */
export function DoctorCombobox({ id, doctors, value, onChange, isInvalid, describedBy }: DoctorComboboxProps) {
  const t = useTranslations("patients");

  return (
    <Combobox
      items={doctors}
      value={doctors.find((doctor) => doctor._id === value) ?? null}
      onValueChange={(doctor: DoctorSummary | null) => onChange(doctor?._id ?? "")}
      itemToStringLabel={(doctor: DoctorSummary) => doctor.name}
      isItemEqualToValue={(a: DoctorSummary, b: DoctorSummary) => a._id === b._id}
    >
      <ComboboxInput
        id={id}
        className="w-full"
        placeholder={t("doctorComboboxPlaceholder")}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy}
      />
      <ComboboxContent>
        <ComboboxEmpty>{t("doctorComboboxEmpty")}</ComboboxEmpty>
        <ComboboxList>
          {(doctor: DoctorSummary) => (
            <ComboboxItem key={doctor._id} value={doctor}>
              <span className="min-w-0 truncate">
                {doctor.name} <span className="text-muted-foreground">· {doctor.specialization}</span>
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
