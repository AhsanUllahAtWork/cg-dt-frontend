"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import { UsersIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { ResourceList } from "@/components/common/resource-list";
import { Button } from "@/components/ui/button";
import { PatientDialogs, type PatientDialog } from "@/features/patients/components/patient-dialogs";
import { PatientFilters } from "@/features/patients/components/patient-filters";
import { PatientTable } from "@/features/patients/components/patient-table";
import type { PatientListFilters } from "@/features/patients/utils/patient-list-params";
import { usePageCorrection } from "@/hooks/use-page-correction";
import { useUrlState } from "@/hooks/use-url-state";
import { useAbility } from "@/services/authorization/ability-context";
import type { Paginated } from "@/types/api";
import type { Patient } from "@/types/domain";
import { buildFilterChips } from "@/utils/filter-chips";

const RESET_FILTERS = {
  search: undefined,
  condition: undefined,
  status: undefined,
  gender: undefined,
  doctorId: undefined,
  from: undefined,
  to: undefined,
  dateField: undefined,
};

interface PatientListProps {
  query: UseQueryResult<Paginated<Patient>>;
  filters: PatientListFilters;
  /** Set on a doctor's page: scopes filters, creation and deletion to that doctor. */
  lockedDoctorId?: string;
  dialog: PatientDialog | null;
  onDialogChange: (dialog: PatientDialog | null) => void;
  doctorName?: string;
}

/** Filters, table, pagination and modals shared by `/patients` and a doctor's page. */
export function PatientList({ query, filters, lockedDoctorId, dialog, onDialogChange, doctorName }: PatientListProps) {
  const t = useTranslations();
  const ability = useAbility();
  const { setParams } = useUrlState();
  const isGlobal = !lockedDoctorId;
  const handlePageChange = useCallback((page: number) => setParams({ page }), [setParams]);
  usePageCorrection({
    page: filters.page,
    totalPages: query.isPlaceholderData ? undefined : query.data?.meta.totalPages,
    onCorrect: handlePageChange,
  });

  const chips = buildFilterChips([
    { key: "search", value: filters.search, label: t("filters.chipSearch", { value: filters.search }) },
    { key: "condition", value: filters.condition, label: filters.condition },
    { key: "status", value: filters.status, label: filters.status ? t(`status.${filters.status}`) : "" },
    {
      key: "gender",
      value: isGlobal ? filters.gender : "",
      label: filters.gender ? t(`gender.${filters.gender}`) : "",
    },
    { key: "doctorId", value: isGlobal ? filters.doctorId : "", label: doctorName ?? t("filters.doctor") },
    { key: "from", value: filters.from, label: t("filters.chipFrom", { value: filters.from ?? "" }) },
    { key: "to", value: filters.to, label: t("filters.chipTo", { value: filters.to ?? "" }) },
  ]);
  const handleReset = () => setParams(RESET_FILTERS);

  return (
    <>
      <PatientFilters filters={filters} chips={chips} isGlobal={isGlobal} onChange={setParams} onReset={handleReset} />
      <ResourceList
        query={query}
        resource="Patients"
        hasActiveFilters={chips.length > 0}
        onResetFilters={handleReset}
        onPageChange={handlePageChange}
        onPageSizeChange={(limit) => setParams({ limit })}
        emptyState={
          <EmptyState
            icon={<UsersIcon />}
            title={t("patients.emptyTitle")}
            description={t("patients.emptyBody")}
            action={
              ability.can("create", "Patient") && (
                <Button onClick={() => onDialogChange({ type: "create" })}>{t("patients.emptyCta")}</Button>
              )
            }
          />
        }
      >
        {(patients) => (
          <PatientTable
            patients={patients}
            dateField={isGlobal ? filters.dateField : "createdAt"}
            showDoctor={isGlobal}
            onAction={onDialogChange}
          />
        )}
      </ResourceList>
      <PatientDialogs dialog={dialog} lockedDoctorId={lockedDoctorId} onClose={() => onDialogChange(null)} />
    </>
  );
}
