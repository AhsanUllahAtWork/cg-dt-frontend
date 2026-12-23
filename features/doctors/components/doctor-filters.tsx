"use client";

import { useTranslations } from "next-intl";

import { FilterChips, type FilterChip } from "@/components/common/filter-chips";
import { ListDateFilter } from "@/components/common/list-date-filter";
import { OptionSelect } from "@/components/common/option-select";
import { SearchInput } from "@/components/common/search-input";
import { useDoctorFilterOptions } from "@/features/doctors/services/doctor-queries";
import { DOCTOR_SORT_KEYS, type DoctorListFilters } from "@/features/doctors/utils/doctor-list-params";

interface DoctorFiltersProps {
  filters: DoctorListFilters;
  chips: FilterChip[];
  onChange: (updates: Record<string, string | undefined>) => void;
  onReset: () => void;
}

export function DoctorFilters({ filters, chips, onChange, onReset }: DoctorFiltersProps) {
  const t = useTranslations();
  const { data } = useDoctorFilterOptions();
  const toOptions = (label: string, values: string[] = [], selected = "") => [
    { value: "", label: `${label}: ${t("common.all")}` },
    ...[...new Set([...values, selected].filter(Boolean))].map((value) => ({ value, label: value })),
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr]">
        <SearchInput
          value={filters.search}
          placeholder={t("doctors.searchPlaceholder")}
          onSearch={(search) => onChange({ search })}
        />
        {(["specialization", "hospital"] as const).map((key) => (
          <OptionSelect
            key={key}
            label={t(`filters.${key}`)}
            value={filters[key]}
            options={toOptions(t(`filters.${key}`), data?.[`${key}s`], filters[key])}
            onValueChange={(value) => onChange({ [key]: value })}
          />
        ))}
        <OptionSelect
          label={t("filters.sort")}
          value={filters.sort}
          options={DOCTOR_SORT_KEYS.map((key) => ({ value: key, label: t(`sort.${key}`) }))}
          onValueChange={(sort) => onChange({ sort })}
        />
      </div>
      <ListDateFilter from={filters.from} to={filters.to} onChange={({ from, to }) => onChange({ from, to })} />
      <FilterChips chips={chips} onRemove={(key) => onChange({ [key]: undefined })} onReset={onReset} />
    </div>
  );
}
