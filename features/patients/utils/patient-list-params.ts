import {
  isInvertedRange,
  parseIsoDate,
  parseOption,
  parsePage,
  parsePageSize,
  parseObjectId,
  parseSearch,
} from "@/lib/url/search-params";
import { PATIENT_GENDERS, PATIENT_STATUSES } from "@/types/domain";

export const PATIENT_SORTS = {
  newest: { sortBy: "createdAt", sortOrder: "desc" },
  oldest: { sortBy: "createdAt", sortOrder: "asc" },
  name: { sortBy: "name", sortOrder: "asc" },
  visit: { sortBy: "visitDate", sortOrder: "desc" },
  age: { sortBy: "age", sortOrder: "desc" },
} as const;

export type PatientSort = keyof typeof PATIENT_SORTS;

export const PATIENT_SORT_KEYS = Object.keys(PATIENT_SORTS) as PatientSort[];
export const DATE_FIELDS = ["createdAt", "visitDate"] as const;

/** Sanitizes the URL into filters; malformed values fall back to defaults. */
export function parsePatientListParams(params: URLSearchParams) {
  return {
    page: parsePage(params.get("page")),
    limit: parsePageSize(params.get("limit")),
    search: parseSearch(params.get("search")),
    condition: params.get("condition") ?? "",
    status: parseOption(params.get("status"), { allowed: ["", ...PATIENT_STATUSES], fallback: "" }),
    gender: parseOption(params.get("gender"), { allowed: ["", ...PATIENT_GENDERS], fallback: "" }),
    doctorId: parseObjectId(params.get("doctorId")),
    from: parseIsoDate(params.get("from")),
    to: parseIsoDate(params.get("to")),
    dateField: parseOption(params.get("dateField"), { allowed: DATE_FIELDS, fallback: "createdAt" }),
    sort: parseOption(params.get("sort"), { allowed: PATIENT_SORT_KEYS, fallback: "newest" }),
  };
}

export type PatientListFilters = ReturnType<typeof parsePatientListParams>;

/** Maps filters to API query parameters, omitting an inverted date range. */
export function toPatientQuery({ sort, from, to, dateField, ...filters }: PatientListFilters) {
  const isInverted = isInvertedRange(from, to);
  const hasDates = !isInverted && Boolean(from || to);
  return {
    ...filters,
    ...PATIENT_SORTS[sort],
    from: isInverted ? undefined : from,
    to: isInverted ? undefined : to,
    dateField: hasDates ? dateField : undefined,
  };
}

/** The doctor-scoped endpoint has no doctor, gender or date-type filter. */
export function toDoctorPatientQuery(filters: PatientListFilters) {
  return toPatientQuery({ ...filters, doctorId: "", gender: "", dateField: "createdAt" });
}
