import type { DrawnPlaces } from "../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/use-open-query.types";
import type { LayoutName } from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";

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

// Which kind of place draws a layout's read groups: a month's days, a week's all-day columns and its All week row, a day's column, a year's months.
export const DRAWN_PLACES: Partial<Record<LayoutName, DrawnPlaces>> = {
  "calendar-day": "all-day",
  "calendar-month": "month",
  "calendar-week": "week",
  "calendar-year": "year",
};
