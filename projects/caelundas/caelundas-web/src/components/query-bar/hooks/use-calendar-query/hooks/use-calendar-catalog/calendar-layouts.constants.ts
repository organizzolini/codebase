import {
  AppWindow as ApplicationWindow,
  Calendar,
  ChartColumn,
  ChartGantt,
  CircleEqual,
  Database,
  Disc,
  Egg,
  Galaxy,
  Globe,
  Grid3x3,
  Hammer,
  LayoutDashboard,
  LayoutList,
  Map,
  Rainbow,
  Sigma,
  Table,
} from "lucide-react";
import { createElement } from "react";

import { AttributeLead } from "../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import {
  LAYOUT_LABELS,
  LAYOUT_NOTES,
  SKYFIELD_PROJECTIONS,
  TIMELINE_NOTES,
} from "../../../use-layout-parameters/layout-names.constants";

import type { SkyfieldProjectionName } from "../../../../../skyfield/hooks/use-skyfield/skyfield.types";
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
  grid: createElement(LayoutDashboard, { "aria-hidden": "true" }),
  list: createElement(LayoutList, { "aria-hidden": "true" }),
  skyfield: createElement(Galaxy, { "aria-hidden": "true" }),
  table: createElement(Table, { "aria-hidden": "true" }),
  timeline: createElement(ChartGantt, { "aria-hidden": "true" }),
  totals: createElement(Sigma, { "aria-hidden": "true" }),
};

/**
 * The icon each of the skyfield's projections carries.
 */
const PROJECTION_ICONS: Readonly<Record<SkyfieldProjectionName, ReactNode>> = {
  azimuthalEquidistant: createElement(Disc, { "aria-hidden": "true" }),
  equirectangular: createElement(Grid3x3, { "aria-hidden": "true" }),
  gnomonic: createElement(ApplicationWindow, { "aria-hidden": "true" }),
  hammer: createElement(Hammer, { "aria-hidden": "true" }),
  lambertEqualArea: createElement(CircleEqual, { "aria-hidden": "true" }),
  mercator: createElement(Map, { "aria-hidden": "true" }),
  mollweide: createElement(Egg, { "aria-hidden": "true" }),
  orthographic: createElement(Globe, { "aria-hidden": "true" }),
  stereographic: createElement(Rainbow, { "aria-hidden": "true" }),
};

/**
 * The layout menu's rows: branches of layouts, scales or projections.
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
    layouts: ["table", "list", "grid", "charts", "totals"],
    name: "Database",
    note: "The events as rows, cards, charts or totals.",
    slug: "database",
  },
  {
    icon: LAYOUT_ICONS.skyfield,
    name: LAYOUT_LABELS.skyfield,
    note: LAYOUT_NOTES.skyfield,
    projections: SKYFIELD_PROJECTIONS,
    slug: "skyfield",
  },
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
 * A projection of the skyfield as a row of the Layout menu.
 */
const toProjectionOption = ({
  formalName,
  label,
  name,
  note,
  shape,
}: (typeof SKYFIELD_PROJECTIONS)[number]): QueryCatalogOption => ({
  header: shape,
  icon: PROJECTION_ICONS[name],
  keywords: [formalName],
  name: label,
  note,
  slug: `skyfield-${name}`,
});

/**
 * The rows beneath a branch of the Layout menu.
 */
const toBranchOptions = (
  row: (typeof LAYOUT_MENU)[number],
): QueryCatalogOption[] => {
  if ("scales" in row) return row.scales.map((scale) => toScaleOption(scale));

  return "projections" in row
    ? row.projections.map((projection) => toProjectionOption(projection))
    : row.layouts.map((name) => toLayoutOption(name));
};

/**
 * The Layout menu's rows, the same for every link.
 */
export const LAYOUT_OPTIONS: readonly QueryCatalogOption[] = LAYOUT_MENU.map(
  (row) => ({
    children: toBranchOptions(row),
    defaultOpen: true,
    folder: true,
    icon: row.icon,
    name: row.name,
    note: row.note,
    slug: row.slug,
  }),
);
