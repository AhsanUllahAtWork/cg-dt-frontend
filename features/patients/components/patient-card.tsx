"use client";

import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";

import { StatusBadge } from "@/components/common/status-badge";
import { doctorDetailPath } from "@/config/application-paths";
import type { PatientDialog } from "@/features/patients/components/patient-dialogs";
import { PatientRowActions } from "@/features/patients/components/patient-row-actions";
import type { Patient } from "@/types/domain";

interface PatientCardProps {
  patient: Patient;
  dateField: "createdAt" | "visitDate";
  showDoctor: boolean;
  onAction: (dialog: PatientDialog) => void;
}

export function PatientCard({ patient, dateField, showDoctor, onAction }: PatientCardProps) {
  const t = useTranslations();
  const format = useFormatter();
  const rows = [
    [
      t("patients.columns.ageGender"),
      t("patients.ageGender", { age: patient.age, gender: t(`gender.${patient.gender}`) }),
    ],
    [t("patients.columns.condition"), patient.condition],
    [t("patients.columns.phone"), patient.phone],
    [
      t(dateField === "visitDate" ? "patients.columns.visit" : "patients.columns.created"),
      format.dateTime(new Date(patient[dateField]), { dateStyle: "medium" }),
    ],
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 font-medium break-words">{patient.name}</p>
        <StatusBadge status={patient.status} />
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="min-w-0 break-words">{value}</dd>
          </div>
        ))}
        {showDoctor && patient.doctor && (
          <>
            <dt className="text-muted-foreground">{t("patients.columns.doctor")}</dt>
            <dd className="min-w-0 break-words">
              <Link href={doctorDetailPath(patient.doctorId)} className="underline underline-offset-2">
                {patient.doctor.name}
              </Link>
            </dd>
          </>
        )}
      </dl>
      <PatientRowActions patient={patient} onAction={onAction} />
    </div>
  );
}
