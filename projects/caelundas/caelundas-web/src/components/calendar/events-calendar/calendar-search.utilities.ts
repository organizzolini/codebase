import { readLayoutParameters } from "../../../hooks/layout/use-layout-parameters/use-layout-parameters.utilities";
import { readQueryParameters } from "../../../hooks/params/use-query-parameters/query-params-read.utilities";
import { readSkyfieldParameters } from "../../../hooks/params/use-skyfield-parameters/use-skyfield-parameters.utilities";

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
  return { ...readLayoutParameters(search), ...readQueryParameters(search) };
}

/**
 * Reads every search parameter, one reader per hook; a bad value falls back to its default.
 */
export function validateCalendarSearch(
  search: Readonly<Record<string, unknown>>,
): CalendarSearch {
  return { ...readCalendarSearch(search), ...readSkyfieldParameters(search) };
}

// 🔏 Private Functions
