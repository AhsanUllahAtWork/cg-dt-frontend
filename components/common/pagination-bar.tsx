"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { OptionSelect } from "@/components/common/option-select";
import { Button } from "@/components/ui/button";
import { PAGE_SIZES } from "@/lib/url/search-params";
import type { PaginationMeta } from "@/types/api";
import { getPageNumbers } from "@/utils/page-numbers";

interface PaginationBarProps {
  meta: PaginationMeta;
  resource: "Doctors" | "Patients";
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function PaginationBar({ meta, resource, onPageChange, onPageSizeChange }: PaginationBarProps) {
  const t = useTranslations("pagination");
  const { page, limit, total, totalPages } = meta;
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);
  const sizeOptions = PAGE_SIZES.map((size) => ({ value: String(size), label: String(size) }));

  return (
    <div className="flex flex-col gap-3 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <p className="text-muted-foreground" aria-live="polite">
        {t(`range${resource}`, { start, end, total })}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">{t("pageSize")}</span>
          <OptionSelect
            label={t("pageSize")}
            className="w-20"
            value={String(limit)}
            options={sizeOptions}
            onValueChange={(value) => onPageSizeChange(Number(value))}
          />
        </div>
        <nav aria-label={t("label")} className="flex flex-wrap items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            disabled={page <= 1}
            aria-label={t("previous")}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeftIcon />
          </Button>
          {getPageNumbers(page, totalPages).map((entry, index) =>
            entry === null ? (
              <span key={`gap-${index}`} className="px-1 text-muted-foreground" aria-hidden>
                …
              </span>
            ) : (
              <Button
                key={entry}
                variant={entry === page ? "default" : "ghost"}
                size="icon-sm"
                aria-label={t("page", { page: entry })}
                aria-current={entry === page ? "page" : undefined}
                onClick={() => onPageChange(entry)}
              >
                {entry}
              </Button>
            )
          )}
          <Button
            variant="outline"
            size="icon-sm"
            disabled={page >= totalPages}
            aria-label={t("next")}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRightIcon />
          </Button>
        </nav>
      </div>
    </div>
  );
}
