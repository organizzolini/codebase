import {
  CalendarDays,
  CalendarRange,
  ChartColumn,
  ChartGantt,
  Galaxy,
  Sigma,
  Square,
  Table,
} from "lucide-react";

import type { LayoutName } from "./hooks/use-layout-parameters/layout-names.types";
import type { LucideIcon } from "lucide-react";

// 🔐 Private Constants

// 🔑 Public Constants

export const LAYOUT_MENU_TITLE = "Layout";

/**
 * What each layout shows.
 */
export const VIEW_DESCRIPTIONS: Readonly<Record<LayoutName, string>> = {
  "calendar-day": "One day by the hour.",
  "calendar-month":
    "Every day of the month in a grid, with its events as pills.",
  "calendar-week": "Seven days by the hour.",
  charts: "Bar charts of metrics over the groups, stacked by subgroup.",
  skyfield: "Explore the skyfield directly, with controls to pan and zoom.",
  table: "Events as rows nested under their groups, with the columns you pick.",
  timeline: "Events along a time axis, in rows by group.",
  totals: "Cards of totals and unique counts over the filtered events.",
};

/**
 * The icon each layout carries beside its name.
 */
export const LAYOUT_ICONS: Readonly<Record<LayoutName, LucideIcon>> = {
  "calendar-day": Square,
  "calendar-month": CalendarDays,
  "calendar-week": CalendarRange,
  charts: ChartColumn,
  skyfield: Galaxy,
  table: Table,
  timeline: ChartGantt,
  totals: Sigma,
};
