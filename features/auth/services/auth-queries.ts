"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import type { LoginInput } from "@/features/auth/schemas/login-schema";
import { apiClient } from "@/lib/api-client/fetch-client";
import { queryKeys } from "@/lib/query/query-keys";
import type { AdminUser } from "@/types/domain";

/** The auth endpoints nest the profile under `data.user`. */
interface AuthPayload {
  user: AdminUser;
}

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.currentUser,
    queryFn: async ({ signal }) => (await apiClient.get<AuthPayload>("/auth/me", { signal })).user,
  });
}

export function useLogin() {
  return useMutation({
    mutationFn: (credentials: LoginInput) => apiClient.post<AuthPayload>("/auth/login", credentials),
  });
}

export function useLogout() {
  return useMutation({ mutationFn: () => apiClient.post("/auth/logout") });
}
