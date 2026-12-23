"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { Analytics } from "@/features/dashboard/types/analytics";
import { apiClient, type QueryParams } from "@/lib/api-client/fetch-client";
import { queryKeys } from "@/lib/query/query-keys";

export function useAnalytics(params: QueryParams, { isEnabled }: { isEnabled: boolean }) {
  return useQuery({
    queryKey: queryKeys.analytics(params),
    queryFn: ({ signal }) => apiClient.get<Analytics>("/dashboard/analytics", { params, signal }),
    placeholderData: keepPreviousData,
    enabled: isEnabled,
  });
}
