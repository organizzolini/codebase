import { z } from "zod";

import type { SkyfieldProjectionName } from "../../../skyfield/hooks/use-skyfield/skyfield.types";

// 🔐 Private Constants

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
 * Each projection as menus list it; search knows the formal name.
 */
export const SKYFIELD_PROJECTIONS: readonly Readonly<{
  formalName: string;
  label: string;
  name: SkyfieldProjectionName;
  note: string;
}>[] = [
  {
    formalName: "Stereographic",
    label: "Dome",
    name: "stereographic",
    note: "The sky around the pole, with shapes kept true.",
  },
  {
    formalName: "Azimuthal equidistant",
    label: "Disc",
    name: "azimuthalEquidistant",
    note: "The sky around the pole, with distances kept true.",
  },
  {
    formalName: "Lambert equal area",
    label: "Equal area",
    name: "lambertEqualArea",
    note: "The sky around the pole, with sizes kept true.",
  },
  {
    formalName: "Orthographic",
    label: "Globe",
    name: "orthographic",
    note: "Half the sky, as a ball seen from afar.",
  },
  {
    formalName: "Gnomonic",
    label: "Window",
    name: "gnomonic",
    note: "Half the sky, with the shortest paths drawn straight.",
  },
  {
    formalName: "Equirectangular",
    label: "Grid",
    name: "equirectangular",
    note: "The whole sky as an even grid.",
  },
  {
    formalName: "Mercator",
    label: "Mercator",
    name: "mercator",
    note: "The sky unrolled, stretched toward the poles.",
  },
  {
    formalName: "Mollweide",
    label: "Oval",
    name: "mollweide",
    note: "The whole sky in an oval, with sizes kept true.",
  },
  {
    formalName: "Hammer",
    label: "Hammer",
    name: "hammer",
    note: "The whole sky in an oval, with curved parallels.",
  },
];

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
export const PAGED_LAYOUTS = ["table", "list"] as const;

/**
 * The span a timeline link naming none shows.
 */
export const DEFAULT_TIMELINE_SCALE: (typeof TIMELINE_SCALES)[number] = "month";

export const layoutNameSchema = z.enum(LAYOUT_NAMES);

export const skyfieldProjectionSchema = z.enum(
  SKYFIELD_PROJECTIONS.map(({ name }) => name),
);
