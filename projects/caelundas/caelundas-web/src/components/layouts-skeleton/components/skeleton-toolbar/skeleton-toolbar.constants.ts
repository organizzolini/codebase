import type { LayoutName } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The toolbar's tablet height: four rows with a Select strip, else three.
 */
export const TOOLBAR_HEIGHTS: Readonly<Record<LayoutName, string>> = {
  "calendar-day": "md:h-29",
  "calendar-month": "md:h-29",
  "calendar-week": "md:h-29",
  charts: "md:h-38",
  skyfield: "md:h-12",
  table: "md:h-38",
  timeline: "md:h-29",
  totals: "md:h-38",
};

/**
 * The widths of the toolbar's facets, in the order they wrap.
 */
export const TOOLBAR_FACETS = [
  "w-20",
  "w-24",
  "w-28",
  "w-24",
  "w-32",
  "w-28",
  "w-24",
  "w-40",
  "w-24",
  "w-48",
  "w-28",
  "w-20",
  "w-36",
  "w-44",
  "w-24",
  "w-32",
  "w-52",
  "w-28",
  "w-24",
  "w-40",
  "w-20",
  "w-28",
  "w-48",
  "w-24",
  "w-32",
  "w-36",
  "w-20",
  "w-44",
  "w-28",
  "w-24",
  "w-52",
  "w-28",
  "w-20",
  "w-36",
  "w-24",
  "w-32",
] as const;
