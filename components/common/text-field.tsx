"use client";

import { useId, type ComponentProps } from "react";

import { useFieldErrorMessage } from "@/components/common/use-field-error-message";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface TextFieldProps extends ComponentProps<"input"> {
  label: string;
  error?: { type?: string | number; message?: string };
}

export function TextField({ label, error, ...inputProps }: TextFieldProps) {
  const id = useId();
  const message = useFieldErrorMessage(error);

  return (
    <Field data-invalid={Boolean(error) || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...inputProps}
      />
      {message && <FieldError id={`${id}-error`}>{message}</FieldError>}
    </Field>
  );
}
