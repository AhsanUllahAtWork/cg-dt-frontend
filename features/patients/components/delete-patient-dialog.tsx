"use client";

import { useTranslations } from "next-intl";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { useApiErrorMessage } from "@/components/common/use-api-error-message";
import { toast } from "@/components/ui/toast";
import { useDeletePatient } from "@/features/patients/services/patient-queries";
import type { Patient } from "@/types/domain";

interface DeletePatientDialogProps {
  patient: Patient;
  isDoctorScoped: boolean;
  onClose: () => void;
}

export function DeletePatientDialog({ patient, isDoctorScoped, onClose }: DeletePatientDialogProps) {
  const t = useTranslations();
  const getApiErrorMessage = useApiErrorMessage();
  const remove = useDeletePatient(patient, { isDoctorScoped });

  const handleConfirm = () => {
    if (remove.isPending) return;
    remove.mutate(undefined, {
      onSuccess: () => {
        toast.add({ type: "success", title: t("patients.deleted") });
        onClose();
      },
      onError: (error) =>
        toast.add({ type: "error", title: t("errors.generic"), description: getApiErrorMessage(error) }),
    });
  };

  return (
    <ConfirmDialog
      title={t("patients.deleteTitle", { name: patient.name })}
      description={t("patients.deleteBody", { name: patient.name })}
      confirmLabel={t(remove.isPending ? "common.deleting" : "common.delete")}
      isPending={remove.isPending}
      onConfirm={handleConfirm}
      onCancel={onClose}
    />
  );
}
