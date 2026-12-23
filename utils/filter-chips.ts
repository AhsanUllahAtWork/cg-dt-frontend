/** Keeps only the filters that have a value. */
export function buildFilterChips(candidates: { key: string; value?: string; label: string }[]) {
  return candidates.filter((candidate) => candidate.value).map(({ key, label }) => ({ key, label }));
}
