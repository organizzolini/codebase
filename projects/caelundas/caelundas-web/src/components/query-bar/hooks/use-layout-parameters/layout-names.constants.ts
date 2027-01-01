import { z } from "zod";

import { SKYFIELD_PROJECTION_NAMES } from "../../../skyfield/hooks/use-skyfield/projection-names.constants";
import { SKYFIELD_PROJECTION_FAMILIES } from "../../../skyfield/hooks/use-skyfield/projection-tables.constants";

import type { SkyfieldProjectionName } from "../../../skyfield/hooks/use-skyfield/skyfield.types";

// 🔐 Private Constants

const PROJECTION_TEXTS: Readonly<
  Record<
    SkyfieldProjectionName,
    Readonly<{ formalName: string; label: string; note: string }>
  >
> = {
  azimuthalEquidistant: {
    formalName: "Azimuthal equidistant",
    label: "Equidistant azimuthal",
    note: "The sky around the middle, with distances from it kept true.",
  },
  equirectangular: {
    formalName: "Equirectangular",
    label: "Equidistant cylindrical",
    note: "Equirectangular: the whole sky as an even grid.",
  },
  gnomonic: {
    formalName: "Gnomonic",
    label: "Gnomonic azimuthal",
    note: "Half the sky, with great circles drawn straight.",
  },
  hammer: {
    formalName: "Hammer",
    label: "Equiareal pseudoazimuthal",
    note: "Hammer: the whole sky, with areas kept true and parallels curved.",
  },
  lambertEqualArea: {
    formalName: "Lambert azimuthal equal-area",
    label: "Equiareal azimuthal",
    note: "Lambert: the sky around the middle, with areas kept true.",
  },
  mercator: {
    formalName: "Mercator",
    label: "Conformal cylindrical",
    note: "Mercator: the sky unrolled, with shapes kept true and sizes stretched toward the poles.",
  },
  mollweide: {
    formalName: "Mollweide",
    label: "Equiareal pseudocylindrical",
    note: "Mollweide: the whole sky, with areas kept true and parallels straight.",
  },
  orthographic: {
    formalName: "Orthographic",
    label: "Orthographic azimuthal",
    note: "Half the sky, as a globe seen from infinitely far away.",
  },
  stereographic: {
    formalName: "Stereographic",
    label: "Conformal azimuthal",
    note: "Stereographic: the sky around the middle, with shapes kept true.",
  },
};

/**
 * The outline of each family's whole map, which menus head it by.
 */
const FAMILY_SHAPES: Readonly<
  Record<(typeof SKYFIELD_PROJECTION_FAMILIES)[SkyfieldProjectionName], string>
> = {
  cylindrical: "Rectangle",
  ellipse: "Oval",
  polar: "Circle",
};

// 🔑 Public Constants

/**
 * Every layout the calendar offers, in the order the toolbar lists them.
 */
export const LAYOUT_NAMES = [
  "calendar-year",
  "calendar-month",
  "calendar-week",
  "calendar-day",
  "timeline",
  "table",
  "list",
  "grid",
  "charts",
  "totals",
  "skyfield",
] as const;

/**
 * What the toolbar calls each layout.
 */
export const LAYOUT_LABELS: Readonly<
  Record<(typeof LAYOUT_NAMES)[number], string>
> = {
  "calendar-day": "Day",
  "calendar-month": "Month",
  "calendar-week": "Week",
  "calendar-year": "Year",
  charts: "Charts",
  grid: "Grid",
  list: "List",
  skyfield: "Skyfield",
  table: "Table",
  timeline: "Timeline",
  totals: "Totals",
};

/**
 * What each layout shows.
 */
export const LAYOUT_NOTES: Readonly<
  Record<(typeof LAYOUT_NAMES)[number], string>
> = {
  "calendar-day": "One day by the hour.",
  "calendar-month":
    "Every day of the month in a grid, with its events as pills.",
  "calendar-week": "Seven days by the hour.",
  "calendar-year":
    "Every month of the year in a grid, with its events as pills.",
  charts: "Bar charts of metrics over the groups, stacked by subgroup.",
  grid: "The cards of the list, packed into as many columns as fit.",
  list: "Events as cards nested under the cards of their groups.",
  skyfield: "Explore the skyfield directly, with controls to pan and zoom.",
  table: "Events as rows nested under their groups, with the columns you pick.",
  timeline: "Events along a time axis, in rows by group.",
  totals: "Cards of totals and unique counts over the filtered events.",
};

/**
 * Timeline spans, finest to coarsest.
 */
export const TIMELINE_SCALES = ["day", "week", "month", "year"] as const;

/**
 * What the timeline shows at each scale.
 */
export const TIMELINE_NOTES: Readonly<
  Record<(typeof TIMELINE_SCALES)[number], string>
> = {
  day: "Fifteen-minute columns across a day.",
  month: "Days across a month.",
  week: "Days across a week.",
  year: "Months across a year.",
};

/**
 * Each projection as menus list it: property or viewpoint, then class.
 */
export const SKYFIELD_PROJECTIONS = SKYFIELD_PROJECTION_NAMES.map((name) => ({
  ...PROJECTION_TEXTS[name],
  name,
  shape: FAMILY_SHAPES[SKYFIELD_PROJECTION_FAMILIES[name]],
}));

/**
 * How an empty notice names the days each layout shows.
 */
export const LAYOUT_PERIODS: Readonly<
  Record<(typeof LAYOUT_NAMES)[number], string>
> = {
  "calendar-day": "this day",
  "calendar-month": "this month",
  "calendar-week": "this week",
  "calendar-year": "this year",
  charts: "in these days",
  grid: "in these days",
  list: "in these days",
  skyfield: "in these days",
  table: "in these days",
  timeline: "in this period",
  totals: "in these days",
};

/**
 * The layouts that measure the table's days instead of listing them.
 */
export const METRIC_LAYOUTS = ["charts", "totals"] as const;

/**
 * The layouts listing events a page at a time, with picked columns.
 */
export const PAGED_LAYOUTS = ["table", "list", "grid"] as const;

/**
 * The span a timeline link naming none shows.
 */
export const DEFAULT_TIMELINE_SCALE: (typeof TIMELINE_SCALES)[number] = "month";

export const layoutNameSchema = z.enum(LAYOUT_NAMES);
