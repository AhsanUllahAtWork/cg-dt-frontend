"use client";

import { UserXIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { BackButton } from "@/components/common/back-button";
import { EmptyState } from "@/components/common/empty-state";
import { QueryErrorState } from "@/components/common/query-error-state";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { APPLICATION_PATHS } from "@/config/application-paths";
import { DoctorBreadcrumb } from "@/features/doctors/components/doctor-breadcrumb";
import { DoctorDialogs, type DoctorDialog } from "@/features/doctors/components/doctor-dialogs";
import { DoctorProfileCard } from "@/features/doctors/components/doctor-profile-card";
import { useDoctor } from "@/features/doctors/services/doctor-queries";
import { AddPatientButton } from "@/features/patients/components/add-patient-button";
import type { PatientDialog } from "@/features/patients/components/patient-dialogs";
import { PatientList } from "@/features/patients/components/patient-list";
import { useDoctorPatients } from "@/features/patients/services/patient-queries";
import { parsePatientListParams, toDoctorPatientQuery } from "@/features/patients/utils/patient-list-params";
import { useUrlState } from "@/hooks/use-url-state";
import { ApiError } from "@/lib/api-client/api-error";
import { useSectionHref } from "@/lib/section-memory";

export function DoctorDetailView({ doctorId }: { doctorId: string }) {
  const t = useTranslations("doctors");
  const router = useRouter();
  const doctorsHref = useSectionHref()(APPLICATION_PATHS.doctors);
  const { searchParams } = useUrlState();
  const [doctorDialog, setDoctorDialog] = useState<DoctorDialog | null>(null);
  const [patientDialog, setPatientDialog] = useState<PatientDialog | null>(null);
  const [isDeleted, setIsDeleted] = useState(false);
  const { data: doctor, error, refetch } = useDoctor(doctorId);
  const filters = parsePatientListParams(searchParams);
  const patients = useDoctorPatients(doctorId, {
    params: toDoctorPatientQuery(filters),
    isEnabled: Boolean(doctor) && !isDeleted,
  });
  const isMissing = error instanceof ApiError && (error.status === 400 || error.status === 404);

  if (isMissing) {
    return (
      <EmptyState
        icon={<UserXIcon />}
        title={t("notFoundTitle")}
        description={t("notFoundBody")}
        action={
          <Link href={doctorsHref} className={buttonVariants()}>
            {t("back")}
          </Link>
        }
      />
    );
  }
  if (!doctor && error) return <QueryErrorState error={error} onRetry={() => refetch()} />;
  if (!doctor || isDeleted) return <Skeleton className="h-48 w-full rounded-xl" />;

  return (
    <>
      <div className="flex items-center gap-3">
        <BackButton fallbackHref={doctorsHref} />
        <DoctorBreadcrumb name={doctor.name} />
      </div>
      <DoctorProfileCard doctor={doctor} onAction={setDoctorDialog} />
      <section className="flex flex-col gap-4" aria-labelledby="doctor-patients-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="doctor-patients-heading" className="text-lg font-semibold">
            {t("patientsHeading")}
          </h2>
          <AddPatientButton onClick={() => setPatientDialog({ type: "create" })} />
        </div>
        <PatientList
          query={patients}
          filters={filters}
          lockedDoctorId={doctorId}
          dialog={patientDialog}
          onDialogChange={setPatientDialog}
        />
      </section>
      <DoctorDialogs
        dialog={doctorDialog}
        onClose={() => setDoctorDialog(null)}
        onDeleted={() => {
          setIsDeleted(true);
          router.replace(doctorsHref);
        }}
      />
    </>
  );
}
