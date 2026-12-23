"use client";

import { useTranslations } from "next-intl";

import { ApiError } from "@/lib/api-client/api-error";

/** The API only writes English messages, so failures are described from their status instead. */
export function useApiErrorMessage(): (error: unknown) => string {
  const t = useTranslations("errors");

  return (error) => {
    const status = error instanceof ApiError ? error.status : 0;
    return status === 0 ? t("network") : t("server", { status });
  };
}
