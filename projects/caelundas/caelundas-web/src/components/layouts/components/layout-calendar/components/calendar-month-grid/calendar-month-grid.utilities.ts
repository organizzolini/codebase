import type { EventSpan } from "../../../../../calendar-frame/events-api.types";
import type { MonthGrid } from "../layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.types";

// 🌎 Public Functions

/**
 * The span of the whole grid, its first cell to its last: what the month's bar draws.
 */
export function toGridSpan(grid: Readonly<MonthGrid>): EventSpan {
  return {
    first: grid.weeks[0]?.[0] ?? "",
    last: grid.weeks.at(-1)?.at(-1) ?? "",
  };
}

/**
 * Every span the month's bars count: the grid and its weeks.
 */
export function toMonthSpans(grid: Readonly<MonthGrid>): EventSpan[] {
  const spans = [toGridSpan(grid)];

  // A loop rather than a mapping callback keeps the call stack shallow.
  for (const days of grid.weeks) {
    spans.push(toWeekSpan(days));
  }

  return spans;
}

/**
 * The span of a week's days, Sunday to Saturday.
 */
export function toWeekSpan(days: readonly string[]): EventSpan {
  return { first: days[0] ?? "", last: days.at(-1) ?? "" };
}

// 🔏 Private Functions
