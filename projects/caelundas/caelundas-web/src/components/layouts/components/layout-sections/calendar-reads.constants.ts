import type { LayoutName } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";

// 🔐 Private Constants

// 🔑 Public Constants

// The events a flat calendar layout reads in each page. A flat layout reads
// every page before the calendar paints, so this sets how many requests a
// period takes, not when it paints.
export const CALENDAR_PAGE_SIZE = 500;

// Which kind of place draws a layout's read groups: a month's days, a week's or day's all-day columns.
export const DRAWN_PLACES: Partial<Record<LayoutName, "all-day" | "month">> = {
  day: "all-day",
  month: "month",
  week: "all-day",
};
