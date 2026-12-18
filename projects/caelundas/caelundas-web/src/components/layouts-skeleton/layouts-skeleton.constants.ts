import type { LayoutName } from "../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";

// 🔐 Private Constants

const DAYS_PER_WEEK = 7;

// 🔑 Public Constants

export const COLUMN_COUNTS = {
  day: 1,
  week: DAYS_PER_WEEK,
} as const;

/**
 * Each layout's skeleton layout: grid, columns, list, bars, cards, or timeline.
 */
export const LAYOUTS: Readonly<
  Record<
    LayoutName,
    "bars" | "cards" | "columns" | "grid" | "list" | "timeline"
  >
> = {
  charts: "bars",
  day: "columns",
  month: "grid",
  table: "list",
  timeline: "timeline",
  totals: "cards",
  week: "columns",
};
