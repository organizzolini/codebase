import type { EventSpan } from "../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * The year as drawn, bar above bar down to the months.
 */
export interface YearGrid extends YearPeriod {
  halves: readonly YearHalf[];
}

/**
 * Half a year, and its quarters.
 */
export interface YearHalf extends YearPeriod {
  quarters: readonly YearQuarter[];
}

/**
 * A year, half or quarter: its bar's label, place and span.
 */
export interface YearPeriod {
  label: string;
  /**
   * The name its bar's groups open under.
   */
  place: string;
  span: EventSpan;
}

/**
 * A quarter, and its months as `YYYY-MM`.
 */
export interface YearQuarter extends YearPeriod {
  months: readonly string[];
}
