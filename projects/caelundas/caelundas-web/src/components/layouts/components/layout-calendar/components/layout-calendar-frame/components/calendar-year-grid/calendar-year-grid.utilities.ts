import {
  toMonthsSpan,
  toPlace,
} from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";

import { BAR_MONTHS } from "./calendar-year-grid.constants";

import type { EventSpan } from "../../../../../../../calendar-frame/events-api.types";
import type {
  YearGrid,
  YearHalf,
  YearPeriod,
  YearQuarter,
} from "./calendar-year-grid.types";

// 🌎 Public Functions

/**
 * The year around a day: two halves of two quarters of three months.
 */
export function getYearGrid(anchor: Date): YearGrid {
  const year = String(anchor.getUTCFullYear());
  const halves: YearHalf[] = [];

  // Loops rather than mapping callbacks keep the call stacks shallow.
  for (const half of [0, 1]) {
    const quarters: YearQuarter[] = [];

    for (const quarter of [half * 2, half * 2 + 1]) {
      const months: string[] = [];

      for (const month of [1, 2, 3]) {
        months.push(`${year}-${String(quarter * 3 + month).padStart(2, "0")}`);
      }

      const span = toMonthsSpan(months[0] ?? "", 3);

      quarters.push({
        label: `Q${String(quarter + 1)}`,
        months,
        place: toPlace("quarter", span.first),
        span,
      });
    }

    const span = toMonthsSpan(quarters[0]?.months[0] ?? "", 6);

    halves.push({
      label: `H${String(half + 1)}`,
      place: toPlace("half", span.first),
      quarters,
      span,
    });
  }

  const span = toMonthsSpan(`${year}-01`, 12);

  return { halves, label: year, place: toPlace("year", span.first), span };
}

/**
 * Every period of the year that has a bar, top to bottom.
 */
export function listYearPeriods(grid: Readonly<YearGrid>): YearPeriod[] {
  const periods: YearPeriod[] = [grid];

  for (const half of grid.halves) {
    periods.push(half, ...half.quarters);
  }

  return periods;
}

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
