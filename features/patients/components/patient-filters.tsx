"use client";

import { useTranslations } from "next-intl";

import { FilterChips, type FilterChip } from "@/components/common/filter-chips";
import { ListDateFilter } from "@/components/common/list-date-filter";
import { OptionSelect, type SelectOption } from "@/components/common/option-select";
import { SearchInput } from "@/components/common/search-input";
import { usePatientFilterOptions } from "@/features/patients/services/patient-queries";
import { DATE_FIELDS, PATIENT_SORT_KEYS, type PatientListFilters } from "@/features/patients/utils/patient-list-params";
import { PATIENT_GENDERS, PATIENT_STATUSES } from "@/types/domain";

interface FilterSelect {
  key: "condition" | "status" | "doctorId" | "gender";
  label: string;
  options: SelectOption[];
}

interface PatientFiltersProps {
  filters: PatientListFilters;
  chips: FilterChip[];
  /** `false` on a doctor's page, where the doctor, gender and date type are not filterable. */
  isGlobal: boolean;
  onChange: (updates: Record<string, string | undefined>) => void;
  onReset: () => void;
}

export function PatientFilters({ filters, chips, isGlobal, onChange, onReset }: PatientFiltersProps) {
  const t = useTranslations();
  const { data } = usePatientFilterOptions();
  const withAll = (label: string, options: SelectOption[]) => [
    { value: "", label: `${label}: ${t("common.all")}` },
    ...options,
  ];
  const conditions = [...new Set([...(data?.conditions ?? []), filters.condition].filter(Boolean))];
  const selects: FilterSelect[] = [
    { key: "condition", label: t("filters.condition"), options: conditions.map((value) => ({ value, label: value })) },
    {
      key: "status",
      label: t("filters.status"),
      options: PATIENT_STATUSES.map((value) => ({ value, label: t(`status.${value}`) })),
    },
  ];
  if (isGlobal) {
    selects.push(
      {
        key: "doctorId",
        label: t("filters.doctor"),
        options: (data?.doctors ?? []).map((doctor) => ({ value: doctor._id, label: doctor.name })),
      },
      {
        key: "gender",
        label: t("filters.gender"),
        options: PATIENT_GENDERS.map((value) => ({ value, label: t(`gender.${value}`) })),
      }
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <SearchInput
        value={filters.search}
        placeholder={t(isGlobal ? "patients.searchPlaceholder" : "patients.doctorSearchPlaceholder")}
        onSearch={(search) => onChange({ search })}
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5">
        {selects.map(({ key, label, options }) => (
          <OptionSelect
            key={key}
            label={label}
            value={filters[key]}
            options={withAll(label, options)}
            onValueChange={(value) => onChange({ [key]: value })}
          />
        ))}
        <OptionSelect
          label={t("filters.sort")}
          value={filters.sort}
          options={PATIENT_SORT_KEYS.map((key) => ({ value: key, label: t(`sort.${key}`) }))}
          onValueChange={(sort) => onChange({ sort })}
        />
      </div>
      <div className="flex flex-wrap items-start gap-3">
        <ListDateFilter from={filters.from} to={filters.to} onChange={({ from, to }) => onChange({ from, to })} />
        {isGlobal && (
          <OptionSelect
            label={t("filters.dateField")}
            className="w-40"
            value={filters.dateField}
            options={DATE_FIELDS.map((value) => ({
              value,
              label: t(value === "createdAt" ? "filters.createdDate" : "filters.visitDate"),
            }))}
            onValueChange={(dateField) => onChange({ dateField })}
          />
        )}
      </div>
      <FilterChips chips={chips} onRemove={(key) => onChange({ [key]: undefined })} onReset={onReset} />
    </div>
  );
}
