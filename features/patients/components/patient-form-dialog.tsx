"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";

import { useApiErrorMessage } from "@/components/common/use-api-error-message";
import { FormDialog } from "@/components/common/form-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from "@/components/ui/toast";
import { APPLICATION_PATHS } from "@/config/application-paths";
import { PatientFormFields } from "@/features/patients/components/patient-form-fields";
import { patientSchema, type PatientInput } from "@/features/patients/schemas/patient-schema";
import { usePatientFilterOptions, useSavePatient } from "@/features/patients/services/patient-queries";
import { toPatientFormValues } from "@/features/patients/utils/patient-form-values";
import { getFieldErrors } from "@/lib/api-client/api-error";
import type { Patient } from "@/types/domain";

interface PatientFormDialogProps {
  patient?: Patient;
  /** Binds a new patient to this doctor and hides the selector. */
  lockedDoctorId?: string;
  onClose: () => void;
}

/** Mounted only while open and keyed by patient, so values never carry between patients. */
export function PatientFormDialog({ patient, lockedDoctorId, onClose }: PatientFormDialogProps) {
  const t = useTranslations();
  const getApiErrorMessage = useApiErrorMessage();
  const formId = useId();
  const save = useSavePatient({ patient, lockedDoctorId });
  const { data: options } = usePatientFilterOptions();
  const [today] = useState(() => new Date().toISOString().slice(0, 10));
  const form = useForm<PatientInput>({
    resolver: zodResolver(patientSchema),
    defaultValues: toPatientFormValues({ patient, lockedDoctorId, today }),
  });
  const isDoctorLocked = !patient && Boolean(lockedDoctorId);
  const hasNoDoctors = !isDoctorLocked && options?.doctors.length === 0;

  const handleSave = form.handleSubmit((values) => {
    if (save.isPending) return;
    save.mutate(values, {
      onSuccess: () => {
        toast.add({ type: "success", title: t(patient ? "patients.updated" : "patients.created") });
        onClose();
      },
      onError: (error) => {
        const fieldErrors = Object.entries(getFieldErrors(error)).filter(([field]) => field in values);
        for (const [field] of fieldErrors) {
          const name = field as keyof PatientInput;
          const messageKey = name === "doctorId" ? "doctor" : name;
          form.setError(name, { type: "server", message: t(`validation.${messageKey}`) });
        }
        if (fieldErrors.length === 0)
          toast.add({ type: "error", title: t("errors.generic"), description: getApiErrorMessage(error) });
      },
    });
  });

  return (
    <FormDialog
      title={t(patient ? "patients.editTitle" : "patients.createTitle")}
      description={t("patients.formDescription")}
      formId={formId}
      submitLabel={t(patient ? "common.save" : "common.create")}
      isDirty={form.formState.isDirty}
      isPending={save.isPending}
      isSubmitDisabled={hasNoDoctors}
      onClose={onClose}
    >
      {hasNoDoctors && (
        <Alert>
          <AlertTitle>{t("patients.noDoctorsTitle")}</AlertTitle>
          <AlertDescription>
            {t("patients.noDoctorsBody")}{" "}
            <Link href={APPLICATION_PATHS.doctors} onClick={onClose}>
              {t("patients.noDoctorsLink")}
            </Link>
          </AlertDescription>
        </Alert>
      )}
      <form id={formId} noValidate onSubmit={handleSave}>
        <PatientFormFields form={form} doctors={isDoctorLocked ? undefined : (options?.doctors ?? [])} />
      </form>
    </FormDialog>
  );
}
