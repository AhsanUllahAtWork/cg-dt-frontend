"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useId } from "react";
import { useForm } from "react-hook-form";

import { useApiErrorMessage } from "@/components/common/use-api-error-message";
import { FormDialog } from "@/components/common/form-dialog";
import { TextField } from "@/components/common/text-field";
import { FieldGroup } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import { doctorSchema, type DoctorInput } from "@/features/doctors/schemas/doctor-schema";
import { useSaveDoctor } from "@/features/doctors/services/doctor-queries";
import { ApiError, getFieldErrors } from "@/lib/api-client/api-error";
import type { Doctor } from "@/types/domain";

const FIELDS = ["name", "specialization", "hospital", "phone", "email"] as const;
const INPUT_TYPES: Partial<Record<(typeof FIELDS)[number], string>> = { phone: "tel", email: "email" };

interface DoctorFormDialogProps {
  doctor?: Doctor;
  onClose: () => void;
}

/** Mounted only while open, so each opening starts from fresh values. */
export function DoctorFormDialog({ doctor, onClose }: DoctorFormDialogProps) {
  const t = useTranslations();
  const getApiErrorMessage = useApiErrorMessage();
  const formId = useId();
  const save = useSaveDoctor(doctor?._id);
  const { register, handleSubmit, setError, formState } = useForm<DoctorInput>({
    resolver: zodResolver(doctorSchema),
    defaultValues: {
      name: doctor?.name ?? "",
      specialization: doctor?.specialization ?? "",
      hospital: doctor?.hospital ?? "",
      phone: doctor?.phone ?? "",
      email: doctor?.email ?? "",
    },
  });

  const handleFailure = (error: Error) => {
    const fieldErrors = getFieldErrors(error);
    const isDuplicateEmail = error instanceof ApiError && error.status === 409;
    if (isDuplicateEmail) fieldErrors.email = t("doctors.duplicateEmail");

    const known = FIELDS.filter((field) => fieldErrors[field]);
    known.forEach((field, index) =>
      setError(
        field,
        { type: "server", message: isDuplicateEmail ? fieldErrors[field] : t(`validation.${field}`) },
        { shouldFocus: index === 0 }
      )
    );
    if (known.length === 0)
      toast.add({ type: "error", title: t("errors.generic"), description: getApiErrorMessage(error) });
  };

  const handleSave = handleSubmit((values) => {
    if (save.isPending) return;
    save.mutate(values, {
      onSuccess: () => {
        toast.add({ type: "success", title: t(doctor ? "doctors.updated" : "doctors.created") });
        onClose();
      },
      onError: handleFailure,
    });
  });

  return (
    <FormDialog
      title={t(doctor ? "doctors.editTitle" : "doctors.createTitle")}
      description={t("doctors.formDescription")}
      formId={formId}
      submitLabel={t(doctor ? "common.save" : "common.create")}
      isDirty={formState.isDirty}
      isPending={save.isPending}
      onClose={onClose}
    >
      <form id={formId} noValidate onSubmit={handleSave}>
        <FieldGroup className="gap-4">
          {FIELDS.map((field) => (
            <TextField
              key={field}
              label={t(`doctors.columns.${field}`)}
              type={INPUT_TYPES[field] ?? "text"}
              error={formState.errors[field]}
              {...register(field)}
            />
          ))}
        </FieldGroup>
      </form>
    </FormDialog>
  );
}
