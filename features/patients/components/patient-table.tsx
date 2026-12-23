"use client";

import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { memo, useMemo } from "react";

import { DataTable, type DataColumn } from "@/components/common/data-table";
import { StatusBadge } from "@/components/common/status-badge";
import { TruncatedText } from "@/components/common/truncated-text";
import { doctorDetailPath } from "@/config/application-paths";
import { PatientCard } from "@/features/patients/components/patient-card";
import type { PatientDialog } from "@/features/patients/components/patient-dialogs";
import { PatientRowActions } from "@/features/patients/components/patient-row-actions";
import type { Patient } from "@/types/domain";

interface PatientTableProps {
  patients: Patient[];
  dateField: "createdAt" | "visitDate";
  showDoctor: boolean;
  onAction: (dialog: PatientDialog) => void;
}

const getPatientId = (patient: Patient) => patient._id;

export const PatientTable = memo(function PatientTable({
  patients,
  dateField,
  showDoctor,
  onAction,
}: PatientTableProps) {
  const t = useTranslations();
  const format = useFormatter();
  const dateHeader = t(dateField === "visitDate" ? "patients.columns.visit" : "patients.columns.created");

  const columns = useMemo<DataColumn<Patient>[]>(() => {
    const doctorColumn: DataColumn<Patient> = {
      id: "doctor",
      header: t("patients.columns.doctor"),
      cell: ({ row: { original } }) =>
        original.doctor ? (
          <Link href={doctorDetailPath(original.doctorId)} className="hover:underline">
            <TruncatedText value={original.doctor.name} className="max-w-36" />
          </Link>
        ) : (
          t("common.notProvided")
        ),
    };

    return [
      {
        id: "name",
        header: t("patients.columns.name"),
        cell: ({ row }) => <TruncatedText value={row.original.name} className="max-w-40 font-medium" />,
      },
      {
        id: "ageGender",
        header: t("patients.columns.ageGender"),
        cell: ({ row }) =>
          t("patients.ageGender", { age: row.original.age, gender: t(`gender.${row.original.gender}`) }),
      },
      {
        id: "condition",
        header: t("patients.columns.condition"),
        cell: ({ row }) => <TruncatedText value={row.original.condition} className="max-w-36" />,
      },
      {
        id: "status",
        header: t("patients.columns.status"),
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      ...(showDoctor ? [doctorColumn] : []),
      { id: "phone", header: t("patients.columns.phone"), cell: ({ row }) => row.original.phone },
      {
        id: "date",
        header: dateHeader,
        cell: ({ row }) => format.dateTime(new Date(row.original[dateField]), { dateStyle: "medium" }),
      },
      {
        id: "actions",
        header: t("common.actions"),
        cell: ({ row }) => <PatientRowActions patient={row.original} onAction={onAction} />,
      },
    ];
  }, [t, format, dateField, dateHeader, showDoctor, onAction]);

  return (
    <DataTable
      rows={patients}
      columns={columns}
      getRowId={getPatientId}
      renderCard={(patient) => (
        <PatientCard patient={patient} dateField={dateField} showDoctor={showDoctor} onAction={onAction} />
      )}
    />
  );
});
