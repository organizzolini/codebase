import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Every layout the calendar offers, in the order the toolbar lists them.
 */
export const LAYOUT_NAMES = [
  "calendar-month",
  "calendar-week",
  "calendar-day",
  "timeline",
  "table",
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
  charts: "Charts",
  skyfield: "Skyfield",
  table: "Table",
  timeline: "Timeline",
  totals: "Totals",
};

/**
 * How an empty notice names the days each layout shows.
 */
export const LAYOUT_PERIODS: Readonly<
  Record<(typeof LAYOUT_NAMES)[number], string>
> = {
  "calendar-day": "this day",
  "calendar-month": "this month",
  "calendar-week": "this week",
  charts: "in these days",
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
 * Timeline spans, finest to coarsest.
 */
export const TIMELINE_SCALES = ["day", "week", "month", "year"] as const;

/**
 * What the toolbar calls each of the timeline's scales.
 */
export const TIMELINE_SCALE_LABELS: Readonly<
  Record<(typeof TIMELINE_SCALES)[number], string>
> = {
  day: "Day",
  month: "Month",
  week: "Week",
  year: "Year",
};

/**
 * The timeline's scale when the link names none.
 */
export const DEFAULT_TIMELINE_SCALE: (typeof TIMELINE_SCALES)[number] = "month";

export const layoutNameSchema = z.enum(LAYOUT_NAMES);

export const timelineScaleSchema = z.enum(TIMELINE_SCALES);
