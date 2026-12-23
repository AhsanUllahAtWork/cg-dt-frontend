"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { useApiErrorMessage } from "@/components/common/use-api-error-message";
import { toast } from "@/components/ui/toast";
import { ReassignOrCascade, type DeleteChoice } from "@/features/doctors/components/reassign-or-cascade";
import { useDeleteDoctor } from "@/features/doctors/services/doctor-queries";
import { ApiError } from "@/lib/api-client/api-error";
import type { Doctor } from "@/types/domain";

interface DeleteDoctorDialogProps {
  doctor: Doctor;
  onClose: () => void;
  onDeleted?: () => void;
}

export function DeleteDoctorDialog({ doctor, onClose, onDeleted }: DeleteDoctorDialogProps) {
  const t = useTranslations();
  const getApiErrorMessage = useApiErrorMessage();
  const remove = useDeleteDoctor(doctor._id);
  const [patientCount, setPatientCount] = useState(doctor.patientCount);
  const [choice, setChoice] = useState<DeleteChoice>({ mode: "reassign", targetId: "", isAcknowledged: false });
  const hasPatients = patientCount > 0;
  const isChoiceComplete = choice.mode === "reassign" ? Boolean(choice.targetId) : choice.isAcknowledged;

  const handleConfirm = () => {
    if (remove.isPending) return;
    const strategy = !hasPatients
      ? { mode: "simple" as const }
      : choice.mode === "reassign"
        ? { mode: "reassign" as const, targetId: choice.targetId }
        : { mode: "cascade" as const };

    remove.mutate(strategy, {
      onSuccess: () => {
        toast.add({ type: "success", title: t("doctors.deleted") });
        onClose();
        onDeleted?.();
      },
      onError: (error) => {
        // Patients were assigned after this list loaded: switch to the safe choices.
        if (error instanceof ApiError && error.code === "DOCTOR_HAS_PATIENTS") {
          const details = error.details as { patientCount?: number } | undefined;
          setPatientCount(details?.patientCount ?? 1);
          return;
        }
        toast.add({ type: "error", title: t("errors.generic"), description: getApiErrorMessage(error) });
      },
    });
  };

  const confirmLabel = !hasPatients
    ? t("common.delete")
    : t(choice.mode === "reassign" ? "doctors.reassignAndDelete" : "doctors.deleteAll");

  return (
    <ConfirmDialog
      title={t("doctors.deleteTitle", { name: doctor.name })}
      description={hasPatients ? t("doctors.hasPatients", { count: patientCount }) : t("doctors.deleteBody")}
      confirmLabel={remove.isPending ? t("common.deleting") : confirmLabel}
      isPending={remove.isPending}
      isConfirmDisabled={hasPatients && !isChoiceComplete}
      onConfirm={handleConfirm}
      onCancel={onClose}
    >
      {hasPatients && (
        <ReassignOrCascade doctorId={doctor._id} patientCount={patientCount} choice={choice} onChange={setChoice} />
      )}
    </ConfirmDialog>
  );
}
