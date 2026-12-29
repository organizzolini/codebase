import { LAYOUT_ICONS } from "../../../../../../../../../query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-layouts.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The levels a time label can be on, finest first.
 */
export const TIME_LABEL_LEVELS = [
  "minute",
  "hour",
  "day",
  "week",
  "month",
  "year",
] as const;

/**
 * The levels a time label's menu opens, with their layouts' icons.
 */
export const OPENABLE_LEVELS = [
  { icon: LAYOUT_ICONS["calendar-day"], label: "Open day", level: "day" },
  { icon: LAYOUT_ICONS["calendar-week"], label: "Open week", level: "week" },
  { icon: LAYOUT_ICONS["calendar-month"], label: "Open month", level: "month" },
  { icon: LAYOUT_ICONS["calendar-year"], label: "Open year", level: "year" },
] as const;
