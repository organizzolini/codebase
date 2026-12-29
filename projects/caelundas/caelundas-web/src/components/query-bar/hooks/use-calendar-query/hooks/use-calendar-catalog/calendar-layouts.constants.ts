import {
  Calendar,
  ChartColumn,
  ChartGantt,
  Database,
  Galaxy,
  LayoutList,
  Sigma,
  Table,
} from "lucide-react";
import { createElement } from "react";

import { AttributeLead } from "../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import {
  LAYOUT_LABELS,
  LAYOUT_NOTES,
  TIMELINE_NOTES,
} from "../../../use-layout-parameters/layout-names.constants";

import type {
  LAYOUT_NAMES,
  TIMELINE_SCALES,
} from "../../../use-layout-parameters/layout-names.constants";
import type { QueryCatalogOption } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔐 Private Constants

// 🔑 Public Constants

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
  list: createElement(LayoutList, { "aria-hidden": "true" }),
  skyfield: createElement(Galaxy, { "aria-hidden": "true" }),
  table: createElement(Table, { "aria-hidden": "true" }),
  timeline: createElement(ChartGantt, { "aria-hidden": "true" }),
  totals: createElement(Sigma, { "aria-hidden": "true" }),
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
    layouts: ["table", "list", "charts", "totals"],
    name: "Database",
    note: "The events as rows, cards, charts or totals.",
    slug: "database",
  },
  "skyfield",
] as const;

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
