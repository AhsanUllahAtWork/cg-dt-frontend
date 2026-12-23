"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { PatientInput } from "@/features/patients/schemas/patient-schema";
import { apiClient, type QueryParams } from "@/lib/api-client/fetch-client";
import { invalidateAfterPatientChange } from "@/lib/query/invalidation";
import { queryKeys } from "@/lib/query/query-keys";
import { markRecentItem } from "@/lib/recent-item";
import type { Patient, PatientFilterOptions } from "@/types/domain";

export function usePatients(params: QueryParams, { isEnabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.patientList(params),
    queryFn: ({ signal }) => apiClient.getPage<Patient>("/patients", { params, signal }),
    placeholderData: keepPreviousData,
    enabled: isEnabled,
  });
}

interface DoctorPatientsOptions {
  params: QueryParams;
  isEnabled: boolean;
}

export function useDoctorPatients(doctorId: string, { params, isEnabled }: DoctorPatientsOptions) {
  return useQuery({
    queryKey: queryKeys.doctorPatientList(doctorId, params),
    queryFn: ({ signal }) => apiClient.getPage<Patient>(`/doctors/${doctorId}/patients`, { params, signal }),
    placeholderData: keepPreviousData,
    enabled: isEnabled,
  });
}

export function usePatientFilterOptions() {
  return useQuery({
    queryKey: queryKeys.patientFilters,
    queryFn: ({ signal }) => apiClient.get<PatientFilterOptions>("/patients/filters", { signal }),
  });
}

interface SavePatientOptions {
  patient?: Patient;
  lockedDoctorId?: string;
}

/** Updates `patient` when given; otherwise creates one, under `lockedDoctorId` if provided. */
export function useSavePatient({ patient, lockedDoctorId }: SavePatientOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ email, ...input }: PatientInput) => {
      if (patient) {
        // An empty string is sent only to clear an email that exists.
        return apiClient.patch<Patient>(`/patients/${patient._id}`, {
          ...input,
          email: patient.email ? email : email || undefined,
        });
      }
      const body = { ...input, email: email || undefined };
      return lockedDoctorId
        ? apiClient.post<Patient>(`/doctors/${lockedDoctorId}/patients`, body)
        : apiClient.post<Patient>("/patients", body);
    },
    onSuccess: (saved, input) => {
      if (!patient) markRecentItem(saved._id);
      invalidateAfterPatientChange(queryClient, patient ? [patient.doctorId, input.doctorId] : [input.doctorId]);
    },
  });
}

/** Deletes through the doctor-scoped route when `isDoctorScoped`, which cannot cross doctors. */
export function useDeletePatient(patient: Patient, { isDoctorScoped }: { isDoctorScoped: boolean }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      apiClient.delete(
        isDoctorScoped ? `/doctors/${patient.doctorId}/patients/${patient._id}` : `/patients/${patient._id}`
      ),
    onSuccess: () => invalidateAfterPatientChange(queryClient, [patient.doctorId]),
  });
}
