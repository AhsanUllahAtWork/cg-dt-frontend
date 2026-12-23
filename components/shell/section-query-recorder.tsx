"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { APPLICATION_PATHS } from "@/config/application-paths";
import { rememberSectionQuery } from "@/lib/section-memory";

const REMEMBERED_PATHS: string[] = [APPLICATION_PATHS.dashboard, APPLICATION_PATHS.doctors, APPLICATION_PATHS.patients];

/** Saves each section's filters as the URL changes; lives in the shell because the mobile menu unmounts. */
export function SectionQueryRecorder() {
  const pathname = usePathname();
  const queryString = useSearchParams().toString();

  useEffect(() => {
    if (REMEMBERED_PATHS.includes(pathname)) rememberSectionQuery(pathname, queryString);
  }, [pathname, queryString]);

  return null;
}
