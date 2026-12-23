import type { LayoutName } from "../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";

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
  charts: "bars",
  skyfield: "skyfield",
  table: "list",
  timeline: "timeline",
  totals: "cards",
};
