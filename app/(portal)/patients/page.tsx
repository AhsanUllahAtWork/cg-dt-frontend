import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { ListSkeleton } from "@/components/common/list-skeleton";
import { PatientsView } from "@/features/patients/components/patients-view";

// Content waits for the session check in the portal layout, so it cannot be validated as instant.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("patients"))("title") };
}

export default function PatientsPage() {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <PatientsView />
    </Suspense>
  );
}
