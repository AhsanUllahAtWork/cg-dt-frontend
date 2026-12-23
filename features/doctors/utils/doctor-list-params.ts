import {
  isInvertedRange,
  parseIsoDate,
  parseOption,
  parsePage,
  parsePageSize,
  parseSearch,
} from "@/lib/url/search-params";

export const DOCTOR_SORTS = {
  newest: { sortBy: "createdAt", sortOrder: "desc" },
  oldest: { sortBy: "createdAt", sortOrder: "asc" },
  name: { sortBy: "name", sortOrder: "asc" },
  patients: { sortBy: "patientCount", sortOrder: "desc" },
} as const;

export type DoctorSort = keyof typeof DOCTOR_SORTS;

export const DOCTOR_SORT_KEYS = Object.keys(DOCTOR_SORTS) as DoctorSort[];

/** Sanitizes the URL into filters; malformed values fall back to defaults. */
export function parseDoctorListParams(params: URLSearchParams) {
  return {
    page: parsePage(params.get("page")),
    limit: parsePageSize(params.get("limit")),
    search: parseSearch(params.get("search")),
    specialization: params.get("specialization") ?? "",
    hospital: params.get("hospital") ?? "",
    from: parseIsoDate(params.get("from")),
    to: parseIsoDate(params.get("to")),
    sort: parseOption(params.get("sort"), { allowed: DOCTOR_SORT_KEYS, fallback: "newest" }),
  };
}

export type DoctorListFilters = ReturnType<typeof parseDoctorListParams>;

/** Maps filters to API query parameters, omitting an inverted date range. */
export function toDoctorQuery({ sort, from, to, ...filters }: DoctorListFilters) {
  const isInverted = isInvertedRange(from, to);
  return { ...filters, ...DOCTOR_SORTS[sort], from: isInverted ? undefined : from, to: isInverted ? undefined : to };
}
