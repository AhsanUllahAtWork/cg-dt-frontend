"use client";

import { RotateCwIcon, TriangleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ApiError } from "@/lib/api-client/api-error";

interface QueryErrorStateProps {
  error: unknown;
  onRetry: () => void;
}

export function QueryErrorState({ error, onRetry }: QueryErrorStateProps) {
  const t = useTranslations();
  const status = error instanceof ApiError ? error.status : undefined;
  const description =
    status === 0 ? t("errors.network") : status ? t("errors.server", { status }) : t("errors.generic");

  return (
    <Empty role="alert" className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <TriangleAlertIcon />
        </EmptyMedia>
        <EmptyTitle>{t("errors.title")}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button type="button" variant="outline" onClick={onRetry}>
          <RotateCwIcon data-icon="inline-start" />
          {t("common.retry")}
        </Button>
      </EmptyContent>
    </Empty>
  );
}
