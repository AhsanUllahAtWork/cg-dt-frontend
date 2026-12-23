"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { reportError } from "@/services/telemetry/error-reporter";

export default function PortalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations();

  useEffect(() => reportError(error, { context: "PortalError", digest: error.digest }), [error]);

  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
      <h1 className="text-lg font-semibold">{t("errors.pageTitle")}</h1>
      <Button onClick={reset}>{t("common.retry")}</Button>
    </div>
  );
}
