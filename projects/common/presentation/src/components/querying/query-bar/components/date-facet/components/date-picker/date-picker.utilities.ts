import { RELATIVE_PERIODS } from "./date-picker.constants";

import type { DateRangeValue, RelativePeriod } from "./date-picker.types";

// 🌎 Public Functions

/**
 * Whether a value names a current period.
 */
export function isRelativePeriod(value: string): value is RelativePeriod {
  const periods: readonly string[] = RELATIVE_PERIODS;

  return periods.includes(value);
}

/**
 * The days a word stands for: its period around the date's local day, weeks starting on Sunday.
 */
export function toRelativeRange(
  period: RelativePeriod,
  today: Date,
): DateRangeValue {
  // Computed here, as a call would deepen every stack that reads a link's days.
  const year = today.getFullYear();
  const month = today.getMonth();
  const sunday = today.getDate() - today.getDay();
  // UTC midnights stand for calendar days, so their ISO dates are the days.
  const spans: Readonly<Record<RelativePeriod, readonly [number, number]>> = {
    "this-month": [Date.UTC(year, month, 1), Date.UTC(year, month + 1, 0)],
    "this-week": [
      Date.UTC(year, month, sunday),
      Date.UTC(year, month, sunday + 6),
    ],
    "this-year": [Date.UTC(year, 0, 1), Date.UTC(year, 11, 31)],
  };
  const [from, to] = spans[period];

  return {
    from: new Date(from).toISOString().slice(0, "YYYY-MM-DD".length),
    to: new Date(to).toISOString().slice(0, "YYYY-MM-DD".length),
  };
}

// 🔏 Private Functions
