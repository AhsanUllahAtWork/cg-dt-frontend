"use client";

import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { useAbility } from "@/services/authorization/ability-context";

export function AddPatientButton({ onClick }: { onClick: () => void }) {
  const t = useTranslations("patients");
  const ability = useAbility();
  if (!ability.can("create", "Patient")) return null;

  return (
    <Button onClick={onClick}>
      <PlusIcon data-icon="inline-start" />
      {t("add")}
    </Button>
  );
}
