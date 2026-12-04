import type { PageData } from "../../../../calendar/events-calendar/components/events-api/events-api.types";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * The place of the page's first row in the whole list, from 1; none without a page.
 */
export function getFirstPosition(page: null | PageData): number | undefined {
  return page === null ? undefined : (page.number - 1) * page.size + 1;
}

/**
 * The rows a page covers in the whole list, such as "26–50"; the last page ends where the list does.
 */
export function getPageRange(
  page: number,
  size: number,
  total: number,
): string {
  const start = (page - 1) * size + 1;
  const end = Math.max(start, Math.min(page * size, total));

  return `${String(start)}–${String(end)}`;
}

/**
 * The rows the page shows, as "1 to 25 of 130"; "0 to 0 of 0" for an empty list.
 */
export function getShownRange(page: PageData): string {
  const first = page.total === 0 ? 0 : (page.number - 1) * page.size + 1;
  const last = Math.min(page.number * page.size, page.total);

  return `${String(first)} to ${String(last)} of ${String(page.total)}`;
}
