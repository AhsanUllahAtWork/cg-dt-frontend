"use client";

import { PlusIcon, StethoscopeIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useState } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { ResourceList } from "@/components/common/resource-list";
import { Button } from "@/components/ui/button";
import { DoctorDialogs, type DoctorDialog } from "@/features/doctors/components/doctor-dialogs";
import { DoctorFilters } from "@/features/doctors/components/doctor-filters";
import { DoctorTable } from "@/features/doctors/components/doctor-table";
import { useDoctors } from "@/features/doctors/services/doctor-queries";
import { parseDoctorListParams, toDoctorQuery } from "@/features/doctors/utils/doctor-list-params";
import { usePageCorrection } from "@/hooks/use-page-correction";
import { useUrlState } from "@/hooks/use-url-state";
import { useAbility } from "@/services/authorization/ability-context";
import { buildFilterChips } from "@/utils/filter-chips";

const RESET_FILTERS = {
  search: undefined,
  specialization: undefined,
  hospital: undefined,
  from: undefined,
  to: undefined,
};

export function DoctorsView() {
  const t = useTranslations();
  const ability = useAbility();
  const { searchParams, setParams } = useUrlState();
  const [dialog, setDialog] = useState<DoctorDialog | null>(null);
  const filters = parseDoctorListParams(searchParams);
  const query = useDoctors(toDoctorQuery(filters));

  const handlePageChange = useCallback((page: number) => setParams({ page }), [setParams]);
  usePageCorrection({
    page: filters.page,
    totalPages: query.isPlaceholderData ? undefined : query.data?.meta.totalPages,
    onCorrect: handlePageChange,
  });

  const chips = buildFilterChips([
    { key: "search", value: filters.search, label: t("filters.chipSearch", { value: filters.search }) },
    { key: "specialization", value: filters.specialization, label: filters.specialization },
    { key: "hospital", value: filters.hospital, label: filters.hospital },
    { key: "from", value: filters.from, label: t("filters.chipFrom", { value: filters.from ?? "" }) },
    { key: "to", value: filters.to, label: t("filters.chipTo", { value: filters.to ?? "" }) },
  ]);
  const handleReset = () => setParams(RESET_FILTERS);
  const canCreate = ability.can("create", "Doctor");
  const openCreate = () => setDialog({ type: "create" });

  return (
    <>
      <PageHeader
        title={t("doctors.title")}
        countLabel={query.data ? t("doctors.count", { count: query.data.meta.total }) : undefined}
        actions={
          canCreate && (
            <Button onClick={openCreate}>
              <PlusIcon data-icon="inline-start" />
              {t("doctors.add")}
            </Button>
          )
        }
      />
      <DoctorFilters filters={filters} chips={chips} onChange={setParams} onReset={handleReset} />
      <ResourceList
        query={query}
        resource="Doctors"
        hasActiveFilters={chips.length > 0}
        onResetFilters={handleReset}
        onPageChange={handlePageChange}
        onPageSizeChange={(limit) => setParams({ limit })}
        emptyState={
          <EmptyState
            icon={<StethoscopeIcon />}
            title={t("doctors.emptyTitle")}
            description={t("doctors.emptyBody")}
            action={canCreate && <Button onClick={openCreate}>{t("doctors.emptyCta")}</Button>}
          />
        }
      >
        {(doctors) => <DoctorTable doctors={doctors} onAction={setDialog} />}
      </ResourceList>
      <DoctorDialogs dialog={dialog} onClose={() => setDialog(null)} />
    </>
  );
}
