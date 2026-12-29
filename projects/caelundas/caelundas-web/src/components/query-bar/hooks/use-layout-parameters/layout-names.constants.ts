import {
  Calendar,
  ChartColumn,
  ChartGantt,
  Database,
  Galaxy,
  Sigma,
  Table,
} from "lucide-react";
import { createElement } from "react";
import { z } from "zod";

import { AttributeLead } from "../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";

import type { QueryCatalogOption } from "@codebase/presentation";
import type { ReactNode } from "react";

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
  skyfield: "Explore the skyfield directly, with controls to pan and zoom.",
  table: "Events as rows nested under their groups, with the columns you pick.",
  timeline: "Events along a time axis, in rows by group.",
  totals: "Cards of totals and unique counts over the filtered events.",
};

/**
 * The icon each layout carries beside its name, a period its glyph.
 */
export const LAYOUT_ICONS: Readonly<
  Record<(typeof LAYOUT_NAMES)[number], ReactNode>
> = {
  "calendar-day": createElement(AttributeLead, {
    label: LAYOUT_LABELS["calendar-day"],
  }),
  "calendar-month": createElement(AttributeLead, {
    label: LAYOUT_LABELS["calendar-month"],
  }),
  "calendar-week": createElement(AttributeLead, {
    label: LAYOUT_LABELS["calendar-week"],
  }),
  "calendar-year": createElement(AttributeLead, {
    label: LAYOUT_LABELS["calendar-year"],
  }),
  charts: createElement(ChartColumn, { "aria-hidden": "true" }),
  skyfield: createElement(Galaxy, { "aria-hidden": "true" }),
  table: createElement(Table, { "aria-hidden": "true" }),
  timeline: createElement(ChartGantt, { "aria-hidden": "true" }),
  totals: createElement(Sigma, { "aria-hidden": "true" }),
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
 * The layout menu's rows: layouts and branches.
 */
export const LAYOUT_MENU = [
  {
    icon: createElement(Calendar, { "aria-hidden": "true" }),
    layouts: [
      "calendar-year",
      "calendar-month",
      "calendar-week",
      "calendar-day",
    ],
    name: "Calendar",
    note: "Days in a grid or by the hour.",
    slug: "calendar",
  },
  {
    icon: LAYOUT_ICONS.timeline,
    name: LAYOUT_LABELS.timeline,
    note: LAYOUT_NOTES.timeline,
    scales: ["year", "month", "week", "day"],
    slug: "timeline",
  },
  {
    icon: createElement(Database, { "aria-hidden": "true" }),
    layouts: ["table", "charts", "totals"],
    name: "Database",
    note: "The events as rows, charts or totals.",
    slug: "database",
  },
  "skyfield",
] as const;

/** What the layout search asks for. */
export const LAYOUT_PLACEHOLDER = "Search layouts...";

/**
 * A layout as a row of the Layout menu.
 */
const toLayoutOption = (
  name: (typeof LAYOUT_NAMES)[number],
): QueryCatalogOption => ({
  icon: LAYOUT_ICONS[name],
  name: LAYOUT_LABELS[name],
  note: LAYOUT_NOTES[name],
  slug: name,
});

/**
 * A timeline scale as a row of the Layout menu.
 */
const toScaleOption = (
  scale: (typeof TIMELINE_SCALES)[number],
): QueryCatalogOption => ({
  icon: LAYOUT_ICONS[`calendar-${scale}`],
  name: LAYOUT_LABELS[`calendar-${scale}`],
  note: TIMELINE_NOTES[scale],
  slug: `timeline-${scale}`,
});

/**
 * The Layout menu's rows, the same for every link.
 */
export const LAYOUT_OPTIONS: readonly QueryCatalogOption[] = LAYOUT_MENU.map(
  (row) =>
    typeof row === "string"
      ? toLayoutOption(row)
      : {
          children:
            "scales" in row
              ? row.scales.map((scale) => toScaleOption(scale))
              : row.layouts.map((name) => toLayoutOption(name)),
          defaultOpen: true,
          folder: true,
          icon: row.icon,
          name: row.name,
          note: row.note,
          slug: row.slug,
        },
);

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
 * The span a timeline link naming none shows.
 */
export const DEFAULT_TIMELINE_SCALE: (typeof TIMELINE_SCALES)[number] = "month";

export const layoutNameSchema = z.enum(LAYOUT_NAMES);
