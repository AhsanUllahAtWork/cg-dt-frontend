import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";

import { DEFAULT_LOCALE, LOCALE_COOKIE, localeSchema } from "@/config/locales";

/** The language comes from a cookie; dates stay in UTC to match the API's default date filters. */
export default getRequestConfig(async () => {
  const stored = localeSchema.safeParse((await cookies()).get(LOCALE_COOKIE)?.value);
  const locale = stored.success ? stored.data : DEFAULT_LOCALE;

  return { locale, timeZone: "UTC", messages: (await import(`@/messages/${locale}.json`)).default };
});
