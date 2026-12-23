import { z } from "zod";

export const LOCALES = ["en", "es"] as const;

export const DEFAULT_LOCALE = "en";

export const LOCALE_COOKIE = "NEXT_LOCALE";

/** Each language is listed under its own name, so these are deliberately not translated. */
export const LOCALE_NAMES: Record<Locale, string> = { en: "English", es: "Español" };

export const localeSchema = z.enum(LOCALES);

export type Locale = z.infer<typeof localeSchema>;
