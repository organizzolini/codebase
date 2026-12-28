import { toMonthsSpan } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";

import { BAR_MONTHS } from "./calendar-year-grid.constants";

import type { EventSpan } from "../../../../../../../calendar-frame/events-api.types";

// 🌎 Public Functions

/**
 * Every span the year's bars count, top to bottom.
 */
export function toYearSpans(anchor: Date): EventSpan[] {
  const spans: EventSpan[] = [];
  const year = String(anchor.getUTCFullYear());

  // A loop over constants rather than the grid itself keeps the call stacks shallow.
  for (const [month, count] of BAR_MONTHS) {
    spans.push(toMonthsSpan(`${year}-${month}`, count));
  }

  return spans;
}

// 🔏 Private Functions
