"use client";

import { PencilIcon, Trash2Icon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { DoctorDialog } from "@/features/doctors/components/doctor-dialogs";
import { useAbility } from "@/services/authorization/ability-context";
import type { Doctor } from "@/types/domain";
import { getInitials } from "@/utils/initials";

export function DoctorProfileCard({ doctor, onAction }: { doctor: Doctor; onAction: (dialog: DoctorDialog) => void }) {
  const t = useTranslations("doctors");
  const tCommon = useTranslations("common");
  const format = useFormatter();
  const ability = useAbility();

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <Avatar size="lg">
          <AvatarFallback>{getInitials(doctor.name)}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <h1 className="text-xl font-semibold break-words">{doctor.name}</h1>
          <Badge variant="secondary" className="max-w-full">
            <span className="truncate">{doctor.specialization}</span>
          </Badge>
          <p className="text-sm break-words">{doctor.hospital}</p>
          <div className="flex flex-col gap-1 text-sm sm:flex-row sm:flex-wrap sm:gap-4">
            <a href={`mailto:${doctor.email}`} className="break-all underline underline-offset-2">
              {doctor.email}
            </a>
            <a href={`tel:${doctor.phone.replace(/[^\d+]/g, "")}`} className="underline underline-offset-2">
              {doctor.phone}
            </a>
          </div>
          <p className="text-xs text-muted-foreground">
            {t("createdOn", { date: format.dateTime(new Date(doctor.createdAt), { dateStyle: "medium" }) })}
          </p>
        </div>
        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
          <dl className="sm:text-right">
            <dt className="text-xs text-muted-foreground">{t("totalPatients")}</dt>
            <dd className="text-2xl font-semibold">{doctor.patientCount}</dd>
          </dl>
          <div className="flex gap-2">
            {ability.can("update", "Doctor") && (
              <Button variant="outline" size="sm" onClick={() => onAction({ type: "edit", doctor })}>
                <PencilIcon data-icon="inline-start" />
                {tCommon("edit")}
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
        </div>
      </CardContent>
    </Card>
  );
}
