import type { LayoutName } from "../query-bar/hooks/use-layout-parameters/layout-names.types";

// 🔐 Private Constants

const DAYS_PER_WEEK = 7;

// 🔑 Public Constants

export const COLUMN_COUNTS = {
  "calendar-day": 1,
  "calendar-week": DAYS_PER_WEEK,
} as const;

/**
 * Each layout's skeleton layout: grid, columns, list, bars, cards, timeline, or skyfield.
 */
export const LAYOUTS: Readonly<
  Record<
    LayoutName,
    "bars" | "cards" | "columns" | "grid" | "list" | "skyfield" | "timeline"
  >
> = {
  "calendar-day": "columns",
  "calendar-month": "grid",
  "calendar-week": "columns",
  "calendar-year": "grid",
  charts: "bars",
  list: "cards",
  skyfield: "skyfield",
  table: "list",
  timeline: "timeline",
  totals: "cards",
};
