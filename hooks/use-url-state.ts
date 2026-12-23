"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

import { buildSearchString } from "@/lib/url/search-params";

/**
 * Reads and writes filters in the URL.
 *
 * @remarks Uses the native History API, which Next.js keeps in sync with `useSearchParams`
 * without a server round trip. Any change other than `page` resets `page` to 1.
 */
export function useUrlState() {
  const searchParams = useSearchParams();

  const setParams = useCallback((updates: Record<string, string | number | undefined>) => {
    const query = buildSearchString(window.location.search.slice(1), updates);
    const url = `${window.location.pathname}${query ? `?${query}` : ""}`;
    // Page changes are navigations worth returning to; typing in a filter is not.
    if ("page" in updates) window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  }, []);

  return { searchParams, setParams };
}
