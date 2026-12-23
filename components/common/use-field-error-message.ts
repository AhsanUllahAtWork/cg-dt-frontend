"use client";

import { useTranslations } from "next-intl";

/** Schema errors carry translation keys; server errors (`type: "server"`) are already translated. */
export function useFieldErrorMessage(error?: { type?: string | number; message?: string }): string | undefined {
  const t = useTranslations("validation");
  if (!error?.message) return undefined;
  if (error.type === "server") return error.message;
  return t(error.message as Parameters<typeof t>[0]);
}
