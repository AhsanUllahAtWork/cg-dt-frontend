import type { QueryClient, QueryKey } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query/query-keys";

function invalidateAll(queryClient: QueryClient, keys: QueryKey[]): void {
  for (const queryKey of keys) void queryClient.invalidateQueries({ queryKey });
}

/** Refreshes every view affected by creating or editing a doctor. */
export function invalidateAfterDoctorSave(queryClient: QueryClient, doctorId: string): void {
  invalidateAll(queryClient, [queryKeys.doctors, queryKeys.doctor(doctorId), queryKeys.patients, queryKeys.dashboard]);
}

/**
 * Refreshes every view affected by deleting a doctor, including reassigned or cascaded patients.
 *
 * @remarks The deleted doctor's own queries are removed, not refetched, to avoid a 404.
 */
export function invalidateAfterDoctorDelete(queryClient: QueryClient, doctorId: string): void {
  queryClient.removeQueries({ queryKey: queryKeys.doctor(doctorId) });
  queryClient.removeQueries({ queryKey: queryKeys.doctorPatients(doctorId) });
  invalidateAll(queryClient, [
    queryKeys.doctors,
    ["doctor"],
    queryKeys.allDoctorPatients,
    queryKeys.patients,
    queryKeys.dashboard,
  ]);
}

/** Refreshes every view affected by a patient change; pass both doctor ids on reassignment. */
export function invalidateAfterPatientChange(queryClient: QueryClient, doctorIds: readonly string[]): void {
  invalidateAll(queryClient, [
    ...[...new Set(doctorIds)].map(queryKeys.doctor),
    queryKeys.allDoctorPatients,
    queryKeys.doctors,
    queryKeys.patients,
    queryKeys.dashboard,
  ]);
}
