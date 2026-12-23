"use client";

import { PencilIcon, Trash2Icon, UsersIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button, buttonVariants } from "@/components/ui/button";
import { doctorDetailPath } from "@/config/application-paths";
import type { DoctorDialog } from "@/features/doctors/components/doctor-dialogs";
import { useAbility } from "@/services/authorization/ability-context";
import type { Doctor } from "@/types/domain";

export function DoctorRowActions({ doctor, onAction }: { doctor: Doctor; onAction: (dialog: DoctorDialog) => void }) {
  const t = useTranslations("doctors");
  const ability = useAbility();

  return (
    <div className="flex items-center gap-1">
      <Link
        href={doctorDetailPath(doctor._id)}
        aria-label={t("viewPatients", { name: doctor.name })}
        className={buttonVariants({ variant: "soft", size: "icon-sm" })}
      >
        <UsersIcon />
      </Link>
      {ability.can("update", "Doctor") && (
        <Button
          variant="info"
          size="icon-sm"
          aria-label={t("editLabel", { name: doctor.name })}
          onClick={() => onAction({ type: "edit", doctor })}
        >
          <PencilIcon />
        </Button>
      )}
      {ability.can("delete", "Doctor") && (
        <Button
          variant="destructive"
          size="icon-sm"
          aria-label={t("deleteLabel", { name: doctor.name })}
          onClick={() => onAction({ type: "delete", doctor })}
        >
          <Trash2Icon />
        </Button>
      )}
    </div>
  );
}
