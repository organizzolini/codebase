import {
  calendarSearchSchema,
  pageSearchSchema,
} from "./calendar-search.schemas";

import type { CalendarSearch } from "./calendar-search.types";

// 🌎 Public Functions

/**
 * The route reloads for a calendar's search change, not a sky, metrics or folded-strips one, which the layouts and strips read themselves.
 */
export function getCalendarReloadKey(
  search: Readonly<Record<string, unknown>>,
): string {
  return JSON.stringify({
    ...readCalendarSearch(search),
    fold: undefined,
    "layout.ad": undefined,
    "layout.compare": undefined,
    "select.metrics": undefined,
  });
}

/**
 * Reads the calendar's own search parameters, leaving out the backdrop's, so a sky change does not re-render the page.
 */
export function readCalendarSearch(
  search: Readonly<Record<string, unknown>>,
): CalendarSearch {
  return pageSearchSchema.parse(search);
}

/**
 * Reads every search parameter, one schema; a bad value falls back to its default.
 */
export function validateCalendarSearch(
  search: Readonly<Record<string, unknown>>,
): CalendarSearch {
  return calendarSearchSchema.parse(search);
}

// 🔏 Private Functions
