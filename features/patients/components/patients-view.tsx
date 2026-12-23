"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { PageHeader } from "@/components/common/page-header";
import { AddPatientButton } from "@/features/patients/components/add-patient-button";
import type { PatientDialog } from "@/features/patients/components/patient-dialogs";
import { PatientList } from "@/features/patients/components/patient-list";
import { usePatientFilterOptions, usePatients } from "@/features/patients/services/patient-queries";
import { parsePatientListParams, toPatientQuery } from "@/features/patients/utils/patient-list-params";
import { useUrlState } from "@/hooks/use-url-state";

export function PatientsView() {
  const t = useTranslations("patients");
  const { searchParams } = useUrlState();
  const [dialog, setDialog] = useState<PatientDialog | null>(null);
  const filters = parsePatientListParams(searchParams);
  const query = usePatients(toPatientQuery(filters));
  const { data: options } = usePatientFilterOptions();

  return (
    <>
      <PageHeader
        title={t("title")}
        countLabel={query.data ? t("count", { count: query.data.meta.total }) : undefined}
        actions={<AddPatientButton onClick={() => setDialog({ type: "create" })} />}
      />
      <PatientList
        query={query}
        filters={filters}
        dialog={dialog}
        onDialogChange={setDialog}
        doctorName={options?.doctors.find((doctor) => doctor._id === filters.doctorId)?.name}
      />
    </>
  );
}
