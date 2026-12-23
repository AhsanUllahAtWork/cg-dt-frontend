"use client";

import { useEffect } from "react";

interface PageCorrectionOptions {
  page: number;
  totalPages: number | undefined;
  onCorrect: (page: number) => void;
}

/** Steps back when the current page no longer exists, such as after deleting its only row. */
export function usePageCorrection({ page, totalPages, onCorrect }: PageCorrectionOptions): void {
  useEffect(() => {
    if (totalPages === undefined) return;
    const lastPage = Math.max(totalPages, 1);
    if (page > lastPage) onCorrect(lastPage);
  }, [page, totalPages, onCorrect]);
}
