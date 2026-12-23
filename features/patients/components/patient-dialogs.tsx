"use client";

import dynamic from "next/dynamic";

import type { Patient } from "@/types/domain";

const PatientFormDialog = dynamic(
  () => import("@/features/patients/components/patient-form-dialog").then((module) => module.PatientFormDialog),
  // Gives the chunk its own Suspense boundary; without it the whole page is hidden while it loads.
  { loading: () => null }
);
const DeletePatientDialog = dynamic(
  () => import("@/features/patients/components/delete-patient-dialog").then((module) => module.DeletePatientDialog),
  // Gives the chunk its own Suspense boundary; without it the whole page is hidden while it loads.
  { loading: () => null }
);

export type PatientDialog =
  { type: "create" } | { type: "edit"; patient: Patient } | { type: "delete"; patient: Patient };

interface PatientDialogsProps {
  dialog: PatientDialog | null;
  lockedDoctorId?: string;
  onClose: () => void;
}

export function PatientDialogs({ dialog, lockedDoctorId, onClose }: PatientDialogsProps) {
  if (!dialog) return null;
  if (dialog.type === "delete") {
    return <DeletePatientDialog patient={dialog.patient} isDoctorScoped={Boolean(lockedDoctorId)} onClose={onClose} />;
  }
  const patient = dialog.type === "edit" ? dialog.patient : undefined;
  return (
    <PatientFormDialog
      key={patient?._id ?? "new"}
      patient={patient}
      lockedDoctorId={lockedDoctorId}
      onClose={onClose}
    />
  );
}
