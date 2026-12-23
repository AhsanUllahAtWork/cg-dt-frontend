"use client";

import { PencilIcon, Trash2Icon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { PatientDialog } from "@/features/patients/components/patient-dialogs";
import { useAbility } from "@/services/authorization/ability-context";
import type { Patient } from "@/types/domain";

interface PatientRowActionsProps {
  patient: Patient;
  onAction: (dialog: PatientDialog) => void;
}

export function PatientRowActions({ patient, onAction }: PatientRowActionsProps) {
  const t = useTranslations("patients");
  const ability = useAbility();

  return (
    <div className="flex items-center gap-1">
      {ability.can("update", "Patient") && (
        <Button
          variant="info"
          size="icon-sm"
          aria-label={t("editLabel", { name: patient.name })}
          onClick={() => onAction({ type: "edit", patient })}
        >
          <PencilIcon />
        </Button>
      )}
      {ability.can("delete", "Patient") && (
        <Button
          variant="destructive"
          size="icon-sm"
          aria-label={t("deleteLabel", { name: patient.name })}
          onClick={() => onAction({ type: "delete", patient })}
        >
          <Trash2Icon />
        </Button>
      )}
    </div>
  );
}
