"use client";

import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { memo, useMemo } from "react";

import { DataTable, type DataColumn } from "@/components/common/data-table";
import { TruncatedText } from "@/components/common/truncated-text";
import { Badge } from "@/components/ui/badge";
import { doctorDetailPath } from "@/config/application-paths";
import type { DoctorDialog } from "@/features/doctors/components/doctor-dialogs";
import { DoctorRowActions } from "@/features/doctors/components/doctor-row-actions";
import type { Doctor } from "@/types/domain";

interface DoctorTableProps {
  doctors: Doctor[];
  onAction: (dialog: DoctorDialog) => void;
}

const getDoctorId = (doctor: Doctor) => doctor._id;

export const DoctorTable = memo(function DoctorTable({ doctors, onAction }: DoctorTableProps) {
  const t = useTranslations("doctors");
  const tCommon = useTranslations("common");
  const format = useFormatter();

  const columns = useMemo<DataColumn<Doctor>[]>(() => {
    const text = (key: "specialization" | "hospital" | "phone" | "email"): DataColumn<Doctor> => ({
      id: key,
      header: t(`columns.${key}`),
      cell: ({ row }) => <TruncatedText value={row.original[key]} className="max-w-36" />,
    });

    return [
      {
        id: "name",
        header: t("columns.name"),
        cell: ({ row }) => (
          <Link href={doctorDetailPath(row.original._id)} className="font-medium hover:underline">
            <TruncatedText value={row.original.name} />
          </Link>
        ),
      },
      text("specialization"),
      text("hospital"),
      text("phone"),
      text("email"),
      {
        id: "patients",
        header: t("columns.patients"),
        cell: ({ row }) => <Badge variant="secondary">{row.original.patientCount}</Badge>,
      },
      {
        id: "created",
        header: t("columns.created"),
        cell: ({ row }) => format.dateTime(new Date(row.original.createdAt), { dateStyle: "medium" }),
      },
      {
        id: "actions",
        header: tCommon("actions"),
        cell: ({ row }) => <DoctorRowActions doctor={row.original} onAction={onAction} />,
      },
    ];
  }, [t, tCommon, format, onAction]);

  return (
    <DataTable
      rows={doctors}
      columns={columns}
      getRowId={getDoctorId}
      renderCard={(doctor) => (
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-2">
            <Link href={doctorDetailPath(doctor._id)} className="min-w-0 font-medium break-words hover:underline">
              {doctor.name}
            </Link>
            <Badge variant="secondary">{t("cardPatients", { count: doctor.patientCount })}</Badge>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            {(["specialization", "hospital", "phone", "email"] as const).map((key) => (
              <div key={key} className="contents">
                <dt className="text-muted-foreground">{t(`columns.${key}`)}</dt>
                <dd className="min-w-0 break-words">{doctor[key]}</dd>
              </div>
            ))}
            <dt className="text-muted-foreground">{t("columns.created")}</dt>
            <dd>{format.dateTime(new Date(doctor.createdAt), { dateStyle: "medium" })}</dd>
          </dl>
          <DoctorRowActions doctor={doctor} onAction={onAction} />
        </div>
      )}
    />
  );
});
