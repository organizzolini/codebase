import type { LayoutName } from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The toolbar's height, of fewer rows on a wider window.
 */
export const TOOLBAR_HEIGHTS: Readonly<Record<LayoutName, string>> = {
  "calendar-day": "md:h-38 lg:h-29 xl:h-20",
  "calendar-month": "md:h-38 lg:h-29 xl:h-20",
  "calendar-week": "md:h-38 lg:h-29 xl:h-20",
  "calendar-year": "md:h-38 lg:h-29 xl:h-20",
  charts: "md:h-38 lg:h-29 min-[90rem]:h-20",
  grid: "md:h-47 lg:h-29 min-[90rem]:h-20",
  list: "md:h-47 lg:h-29 min-[90rem]:h-20",
  skyfield: "md:h-12",
  table: "md:h-47 lg:h-29 min-[90rem]:h-20",
  timeline: "md:h-38 lg:h-29 xl:h-20",
  totals: "md:h-38 lg:h-29 min-[90rem]:h-20",
};

/**
 * The widths of the toolbar's valuedAttributes, in the order they wrap.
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
