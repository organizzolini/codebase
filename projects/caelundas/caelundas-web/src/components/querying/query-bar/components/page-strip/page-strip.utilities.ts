import type { PageData } from "../../../../calendar/events-calendar/components/events-api/events-api.types";

// 🌎 Public Functions

/**
 * The place of the page's first row in the whole list, from 1; none without a page.
 */
export function getFirstPosition(page: null | PageData): number | undefined {
  return page === null ? undefined : (page.number - 1) * page.size + 1;
}

// 🔏 Private Functions
