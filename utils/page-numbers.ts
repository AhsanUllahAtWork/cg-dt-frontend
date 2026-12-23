/**
 * Page numbers to show: the first, the last and the neighbours of the current page.
 *
 * @returns `null` entries mark a gap.
 */
export function getPageNumbers(current: number, total: number): (number | null)[] {
  const wanted = [1, current - 1, current, current + 1, total];
  const pages = [...new Set(wanted.filter((page) => page >= 1 && page <= total))].sort((a, b) => a - b);

  return pages.flatMap((page, index) => (index > 0 && page - pages[index - 1] > 1 ? [null, page] : [page]));
}
