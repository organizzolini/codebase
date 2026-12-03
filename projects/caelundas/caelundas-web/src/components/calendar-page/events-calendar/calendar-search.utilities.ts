import { readLayoutParameters } from "../../../hooks/use-layout-params/use-layout-params.utilities";
import { readQueryParameters } from "../../../hooks/use-query-params/query-params-read.utilities";
import { readSkyfieldParameters } from "../../../hooks/use-skyfield-params/use-skyfield-params.utilities";

import type { CalendarSearch } from "./calendar-search.types";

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
  return { ...readLayoutParameters(search), ...readQueryParameters(search) };
}

/**
 * Reads the calendar's search parameters, one reader per hook; a value that does not parse falls back to its default, so a stale link still opens.
 */
export function validateCalendarSearch(
  search: Readonly<Record<string, unknown>>,
): CalendarSearch {
  return { ...readCalendarSearch(search), ...readSkyfieldParameters(search) };
}
