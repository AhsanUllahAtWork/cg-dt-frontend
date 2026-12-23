import type { QueryParams } from "@/lib/api-client/fetch-client";

/** Shared key factory; cross-feature invalidation depends on these prefixes. */
export const queryKeys = {
  currentUser: ["auth", "me"] as const,
  doctors: ["doctors"] as const,
  doctorList: (params: QueryParams) => ["doctors", "list", params] as const,
  doctorFilters: ["doctors", "filters"] as const,
  doctor: (doctorId: string) => ["doctor", doctorId] as const,
  allDoctorPatients: ["doctor-patients"] as const,
  doctorPatients: (doctorId: string) => ["doctor-patients", doctorId] as const,
  doctorPatientList: (doctorId: string, params: QueryParams) => ["doctor-patients", doctorId, params] as const,
  patients: ["patients"] as const,
  patientList: (params: QueryParams) => ["patients", "list", params] as const,
  patientFilters: ["patients", "filters"] as const,
  dashboard: ["dashboard"] as const,
  analytics: (params: QueryParams) => ["dashboard", params] as const,
};
