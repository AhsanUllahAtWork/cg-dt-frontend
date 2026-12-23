"use client";

import { useEffect } from "react";

import { DEFAULT_LOCALE, LOCALE_COOKIE, localeSchema } from "@/config/locales";

import { googleSans } from "@/lib/fonts";
import en from "@/messages/en.json";
import es from "@/messages/es.json";
import { reportError } from "@/services/telemetry/error-reporter";

/** Replaces the root layout, so no providers are available here. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => reportError(error, { context: "GlobalError", digest: error.digest }), [error]);

  const cookie = typeof document === "undefined" ? "" : document.cookie;
  const stored = localeSchema.safeParse(cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`))?.[1]);
  const locale = stored.success ? stored.data : DEFAULT_LOCALE;
  const messages = { en, es }[locale];

  return (
    <html lang={locale} className={googleSans.className}>
      <body>
        <h1>{messages.errors.pageTitle}</h1>
        <button type="button" style={{ font: "inherit" }} onClick={reset}>
          {messages.common.retry}
        </button>
      </body>
    </html>
  );
}
