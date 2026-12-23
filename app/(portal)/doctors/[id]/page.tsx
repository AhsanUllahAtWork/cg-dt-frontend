import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { ListSkeleton } from "@/components/common/list-skeleton";
import { DoctorDetailView } from "@/features/doctors/components/doctor-detail-view";

// Content waits for the session check in the portal layout, so it cannot be validated as instant.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("doctors"))("title") };
}

async function DoctorDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Keyed so dialog state never carries from one doctor to another.
  return <DoctorDetailView key={id} doctorId={id} />;
}

export default function DoctorDetailPage({ params }: PageProps<"/doctors/[id]">) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <DoctorDetail params={params} />
    </Suspense>
  );
}
