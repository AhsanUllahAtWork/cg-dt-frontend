/** In-memory equivalents of the API's filtering, sorting and pagination. */
export function matchesSearch(search: string | null, values: (string | undefined)[]): boolean {
  const term = search?.trim().toLowerCase();
  return !term || values.some((value) => value?.toLowerCase().includes(term));
}

export function isWithinDates(timestamp: string, params: URLSearchParams): boolean {
  const day = timestamp.slice(0, 10);
  const from = params.get("from");
  const to = params.get("to");
  return (!from || day >= from) && (!to || day <= to);
}

export function sortAndPaginate<T extends object>(rows: T[], params: URLSearchParams) {
  const sortBy = (params.get("sortBy") ?? "createdAt") as keyof T;
  const direction = params.get("sortOrder") === "asc" ? 1 : -1;
  const sorted = [...rows].sort((a, b) => {
    const [left, right] = [a[sortBy], b[sortBy]];
    if (typeof left === "number" && typeof right === "number") return (left - right) * direction;
    return String(left).localeCompare(String(right)) * direction;
  });
  const page = Math.max(Number(params.get("page")) || 1, 1);
  const limit = Math.min(Math.max(Number(params.get("limit")) || 10, 1), 100);

  return {
    data: sorted.slice((page - 1) * limit, page * limit),
    meta: { page, limit, total: rows.length, totalPages: Math.ceil(rows.length / limit) },
  };
}
