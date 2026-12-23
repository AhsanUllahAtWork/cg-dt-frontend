"use client";

import dynamic from "next/dynamic";

import type { Doctor } from "@/types/domain";

const DoctorFormDialog = dynamic(
  () => import("@/features/doctors/components/doctor-form-dialog").then((module) => module.DoctorFormDialog),
  // Gives the chunk its own Suspense boundary; without it the whole page is hidden while it loads.
  { loading: () => null }
);
const DeleteDoctorDialog = dynamic(
  () => import("@/features/doctors/components/delete-doctor-dialog").then((module) => module.DeleteDoctorDialog),
  // Gives the chunk its own Suspense boundary; without it the whole page is hidden while it loads.
  { loading: () => null }
);

export type DoctorDialog = { type: "create" } | { type: "edit"; doctor: Doctor } | { type: "delete"; doctor: Doctor };

interface DoctorDialogsProps {
  dialog: DoctorDialog | null;
  onClose: () => void;
  onDeleted?: () => void;
}

export function DoctorDialogs({ dialog, onClose, onDeleted }: DoctorDialogsProps) {
  if (!dialog) return null;
  if (dialog.type === "delete") {
    return <DeleteDoctorDialog doctor={dialog.doctor} onClose={onClose} onDeleted={onDeleted} />;
  }
  return <DoctorFormDialog doctor={dialog.type === "edit" ? dialog.doctor : undefined} onClose={onClose} />;
}
