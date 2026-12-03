import { z } from "zod";

/**
 * Every layout the calendar offers, in the order the toolbar lists them.
 */
export const LAYOUT_NAMES = [
  "month",
  "week",
  "day",
  "timeline",
  "table",
  "charts",
  "totals",
] as const;

/**
 * What the toolbar calls each layout.
 */
export const LAYOUT_LABELS: Readonly<
  Record<(typeof LAYOUT_NAMES)[number], string>
> = {
  charts: "Charts",
  day: "Day",
  month: "Month",
  table: "Table",
  timeline: "Timeline",
  totals: "Totals",
  week: "Week",
};

/**
 * How an empty notice names the days each layout shows.
 */
export const LAYOUT_PERIODS: Readonly<
  Record<(typeof LAYOUT_NAMES)[number], string>
> = {
  charts: "in these days",
  day: "this day",
  month: "this month",
  table: "in these days",
  timeline: "in this period",
  totals: "in these days",
  week: "this week",
};

/**
 * The layouts that measure the table's days instead of listing them.
 */
export const METRIC_LAYOUTS = ["charts", "totals"] as const;

/**
 * How many days the table lists from the day it opens on.
 */
export const AGENDA_DAY_COUNT = 30;

/**
 * The most days the table lists at once.
 */
export const MAXIMUM_AGENDA_DAYS = 366;

/**
 * Timeline spans, finest to coarsest.
 */
export const TIMELINE_SCALES = [
  "day",
  "week",
  "month",
  "quarter",
  "year",
] as const;

/**
 * What the toolbar calls each of the timeline's scales.
 */
export const TIMELINE_SCALE_LABELS: Readonly<
  Record<(typeof TIMELINE_SCALES)[number], string>
> = {
  day: "Day",
  month: "Month",
  quarter: "Quarter",
  week: "Week",
  year: "Year",
};

/**
 * The timeline's scale when the link names none.
 */
export const DEFAULT_TIMELINE_SCALE: (typeof TIMELINE_SCALES)[number] = "month";

export const layoutNameSchema = z.enum(LAYOUT_NAMES);

/**
 * Retired layout names and the layouts they open.
 */
export const RETIRED_LAYOUTS: Readonly<Record<string, string>> = {
  agenda: "table",
  "three-day": "week",
};

export const timelineScaleSchema = z.enum(TIMELINE_SCALES);
