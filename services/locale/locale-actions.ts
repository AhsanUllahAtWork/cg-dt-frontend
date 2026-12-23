"use server";

import { cookies } from "next/headers";

import { LOCALE_COOKIE, localeSchema } from "@/config/locales";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/**
 * Remembers the chosen interface language.
 *
 * @remarks Setting a cookie in a Server Action re-renders the current route, so no revalidation is needed.
 *
 * @throws {@link Error} When the value is not a supported locale.
 */
export async function setLocaleAction(rawLocale: unknown): Promise<void> {
  const parsed = localeSchema.safeParse(rawLocale);
  if (!parsed.success) throw new Error("Unsupported locale");

  (await cookies()).set(LOCALE_COOKIE, parsed.data, { path: "/", maxAge: ONE_YEAR_SECONDS, sameSite: "lax" });
}
