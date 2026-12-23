"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";

import { OptionSelect } from "@/components/common/option-select";
import { TextField } from "@/components/common/text-field";
import { useFieldErrorMessage } from "@/components/common/use-field-error-message";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { DoctorCombobox } from "@/features/patients/components/doctor-combobox";
import type { PatientInput } from "@/features/patients/schemas/patient-schema";
import { PATIENT_GENDERS, PATIENT_STATUSES, type DoctorSummary } from "@/types/domain";

interface PatientFormFieldsProps {
  form: UseFormReturn<PatientInput>;
  doctors?: DoctorSummary[];
}

/** Omit `doctors` to hide the selector when the doctor is fixed. */
export function PatientFormFields({ form, doctors }: PatientFormFieldsProps) {
  const t = useTranslations();
  const id = useId();
  const { register, control, formState } = form;
  const { errors } = formState;
  const notesError = useFieldErrorMessage(errors.notes);
  const doctorError = useFieldErrorMessage(errors.doctorId);
  const selects = [
    { name: "gender", values: PATIENT_GENDERS, group: "gender" },
    { name: "status", values: PATIENT_STATUSES, group: "status" },
  ] as const;

  return (
    <FieldGroup className="gap-4">
      <TextField label={t("patients.fields.name")} error={errors.name} {...register("name")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={t("patients.fields.age")}
          type="number"
          inputMode="numeric"
          error={errors.age}
          {...register("age", { valueAsNumber: true })}
        />
        <TextField
          label={t("patients.fields.visitDate")}
          type="date"
          error={errors.visitDate}
          {...register("visitDate")}
        />
        {selects.map(({ name, values, group }) => (
          <Field key={name}>
            <FieldLabel htmlFor={`${id}-${name}`}>{t(`patients.fields.${name}`)}</FieldLabel>
            <Controller
              control={control}
              name={name}
              render={({ field }) => (
                <OptionSelect
                  id={`${id}-${name}`}
                  label={t(`patients.fields.${name}`)}
                  value={field.value}
                  options={values.map((value) => ({ value, label: t(`${group}.${value}` as "gender.Male") }))}
                  onValueChange={field.onChange}
                />
              )}
            />
          </Field>
        ))}
        <TextField label={t("patients.fields.phone")} type="tel" error={errors.phone} {...register("phone")} />
        <TextField label={t("patients.fields.email")} type="email" error={errors.email} {...register("email")} />
      </div>
      <TextField label={t("patients.fields.condition")} error={errors.condition} {...register("condition")} />
      {doctors && (
        <Field data-invalid={Boolean(doctorError) || undefined}>
          <FieldLabel htmlFor={`${id}-doctor`}>{t("patients.fields.doctor")}</FieldLabel>
          <Controller
            control={control}
            name="doctorId"
            render={({ field }) => (
              <DoctorCombobox
                id={`${id}-doctor`}
                doctors={doctors}
                value={field.value}
                onChange={field.onChange}
                isInvalid={Boolean(doctorError)}
                describedBy={doctorError ? `${id}-doctor-error` : undefined}
              />
            )}
          />
          {doctorError && <FieldError id={`${id}-doctor-error`}>{doctorError}</FieldError>}
        </Field>
      )}
      <Field data-invalid={Boolean(notesError) || undefined}>
        <FieldLabel htmlFor={`${id}-notes`}>{t("patients.fields.notes")}</FieldLabel>
        <Textarea
          id={`${id}-notes`}
          rows={3}
          aria-invalid={Boolean(notesError) || undefined}
          aria-describedby={notesError ? `${id}-notes-error` : undefined}
          {...register("notes")}
        />
        {notesError && <FieldError id={`${id}-notes-error`}>{notesError}</FieldError>}
      </Field>
    </FieldGroup>
  );
}
