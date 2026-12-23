const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;
/** The API rejects longer search terms. */
const MAX_SEARCH_LENGTH = 100;

export const PAGE_SIZES = [10, 20, 50] as const;
export const DEFAULT_PAGE_SIZE = PAGE_SIZES[0];
const MAX_PAGE = 100_000;

/** Returns a page number of at least 1, whatever the URL contains. */
export function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 && page <= MAX_PAGE ? page : 1;
}

export function parsePageSize(value: string | null): number {
  const size = Number(value);
  return PAGE_SIZES.find((allowed) => allowed === size) ?? DEFAULT_PAGE_SIZE;
}

/** Accepts only real calendar dates in `YYYY-MM-DD` form. */
export function parseIsoDate(value: string | null): string | undefined {
  if (!value || !ISO_DATE_PATTERN.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  const isRealDate = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
  return isRealDate ? value : undefined;
}

/** Trims the term and cuts it to the length the API accepts. */
export function parseSearch(value: string | null): string {
  return value?.trim().slice(0, MAX_SEARCH_LENGTH) ?? "";
}

/** Returns the value only if it is shaped like a database id, otherwise an empty string. */
export function parseObjectId(value: string | null): string {
  return value && OBJECT_ID_PATTERN.test(value) ? value : "";
}

interface ParseOptionOptions<T extends string> {
  allowed: readonly T[];
  fallback: T;
}

export function parseOption<T extends string>(value: string | null, { allowed, fallback }: ParseOptionOptions<T>): T {
  return allowed.find((option) => option === value) ?? fallback;
}

export function isInvertedRange(from?: string, to?: string): boolean {
  return Boolean(from && to && from > to);
}

/**
 * Applies changes to a query string, returning to page 1 unless the page itself changed.
 *
 * @param current - The existing query string, without `?`.
 * @param updates - Keys to set; `undefined` or an empty string removes a key.
 */
export function buildSearchString(current: string, updates: Record<string, string | number | undefined>): string {
  const next = new URLSearchParams(current);
  for (const [key, value] of Object.entries(updates)) {
    if (value === undefined || value === "") next.delete(key);
    else next.set(key, String(value));
  }
  if (!("page" in updates)) next.delete("page");
  return next.toString();
}
