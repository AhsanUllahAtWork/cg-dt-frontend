"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { OptionSelect } from "@/components/common/option-select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { apiClient } from "@/lib/api-client/fetch-client";
import { queryKeys } from "@/lib/query/query-keys";
import type { PatientFilterOptions } from "@/types/domain";

export interface DeleteChoice {
  mode: "reassign" | "cascade";
  targetId: string;
  isAcknowledged: boolean;
}

interface ReassignOrCascadeProps {
  doctorId: string;
  patientCount: number;
  choice: DeleteChoice;
  onChange: (choice: DeleteChoice) => void;
}

export function ReassignOrCascade({ doctorId, patientCount, choice, onChange }: ReassignOrCascadeProps) {
  const t = useTranslations("doctors");
  const id = useId();
  const { data } = useQuery({
    queryKey: queryKeys.patientFilters,
    queryFn: ({ signal }) => apiClient.get<PatientFilterOptions>("/patients/filters", { signal }),
  });
  const otherDoctors = data?.doctors.filter((doctor) => doctor._id !== doctorId) ?? [];
  const options = [
    { value: "", label: t("reassignPlaceholder") },
    ...otherDoctors.map((doctor) => ({ value: doctor._id, label: `${doctor.name} · ${doctor.specialization}` })),
  ];

  return (
    <RadioGroup
      value={choice.mode}
      onValueChange={(mode) => onChange({ ...choice, mode: mode as DeleteChoice["mode"], isAcknowledged: false })}
    >
      {(["reassign", "cascade"] as const).map((mode) => (
        <label key={mode} className="flex items-start gap-2 text-sm font-medium">
          <RadioGroupItem value={mode} />
          {t(`${mode}Option`)}
        </label>
      ))}
      {choice.mode === "reassign" && data && otherDoctors.length === 0 && (
        <p className="text-sm text-muted-foreground">{t("noOtherDoctors")}</p>
      )}
      {choice.mode === "reassign" && otherDoctors.length > 0 && (
        <OptionSelect
          label={t("reassignLabel")}
          value={choice.targetId}
          options={options}
          onValueChange={(targetId) => onChange({ ...choice, targetId })}
        />
      )}
      {choice.mode === "cascade" && (
        <label htmlFor={id} className="flex items-start gap-2 rounded-lg border border-destructive/40 p-3 text-sm">
          <Checkbox
            id={id}
            checked={choice.isAcknowledged}
            onCheckedChange={(isChecked) => onChange({ ...choice, isAcknowledged: Boolean(isChecked) })}
          />
          {t("cascadeConfirm", { count: patientCount })}
        </label>
      )}
    </RadioGroup>
  );
}
