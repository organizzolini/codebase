import type { LayoutName } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";

// 🔐 Private Constants

// 🔑 Public Constants

// The events a flat calendar layout reads in each page. A flat layout reads
// every page before the calendar paints, so this sets how many requests a
// period takes, not when it paints.
export const CALENDAR_PAGE_SIZE = 500;

/**
 * Rows a page holds by default, and a group's Show more step.
 */
export const DEFAULT_PAGE_SIZE = 100;

// Which kind of place draws a layout's read groups: a month's days, a week's or day's all-day columns.
export const DRAWN_PLACES: Partial<Record<LayoutName, "all-day" | "month">> = {
  "calendar-day": "all-day",
  "calendar-month": "month",
  "calendar-week": "all-day",
};
