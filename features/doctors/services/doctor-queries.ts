"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { DoctorInput } from "@/features/doctors/schemas/doctor-schema";
import { apiClient, type QueryParams } from "@/lib/api-client/fetch-client";
import { invalidateAfterDoctorDelete, invalidateAfterDoctorSave } from "@/lib/query/invalidation";
import { queryKeys } from "@/lib/query/query-keys";
import { markRecentItem } from "@/lib/recent-item";
import type { Doctor, DoctorFilterOptions } from "@/types/domain";

export function useDoctors(params: QueryParams) {
  return useQuery({
    queryKey: queryKeys.doctorList(params),
    queryFn: ({ signal }) => apiClient.getPage<Doctor>("/doctors", { params, signal }),
    placeholderData: keepPreviousData,
  });
}

export function useDoctorFilterOptions() {
  return useQuery({
    queryKey: queryKeys.doctorFilters,
    queryFn: ({ signal }) => apiClient.get<DoctorFilterOptions>("/doctors/filters", { signal }),
  });
}

export function useDoctor(doctorId: string) {
  return useQuery({
    queryKey: queryKeys.doctor(doctorId),
    queryFn: ({ signal }) => apiClient.get<Doctor>(`/doctors/${encodeURIComponent(doctorId)}`, { signal }),
  });
}

/** Creates a doctor, or updates one when `doctorId` is given. */
export function useSaveDoctor(doctorId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: DoctorInput) =>
      doctorId ? apiClient.patch<Doctor>(`/doctors/${doctorId}`, input) : apiClient.post<Doctor>("/doctors", input),
    onSuccess: (doctor) => {
      if (!doctorId) markRecentItem(doctor._id);
      invalidateAfterDoctorSave(queryClient, doctor._id);
    },
  });
}

export type DeleteDoctorStrategy = { mode: "simple" } | { mode: "cascade" } | { mode: "reassign"; targetId: string };

export function useDeleteDoctor(doctorId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (strategy: DeleteDoctorStrategy) =>
      apiClient.delete(`/doctors/${doctorId}`, {
        params: {
          cascade: strategy.mode === "cascade" ? true : undefined,
          reassignTo: strategy.mode === "reassign" ? strategy.targetId : undefined,
        },
      }),
    onSuccess: () => invalidateAfterDoctorDelete(queryClient, doctorId),
  });
}
