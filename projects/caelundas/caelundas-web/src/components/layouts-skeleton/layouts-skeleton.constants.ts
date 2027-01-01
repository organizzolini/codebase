import type { LayoutName } from "../query-bar/hooks/use-layout-parameters/layout-names.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * A period's bar: its name, then its pills.
 */
export const BAR_CLASS_NAME = "flex shrink-0 gap-2 border-b p-1";

/**
 * What the build's shell lays out, unnamed: a month of five weeks.
 */
export const DEFAULT_ANCHOR = new Date("2001-03-01T12:00:00.000Z");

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
  grid: "cards",
  list: "cards",
  skyfield: "skyfield",
  table: "list",
  timeline: "timeline",
  totals: "cards",
};
