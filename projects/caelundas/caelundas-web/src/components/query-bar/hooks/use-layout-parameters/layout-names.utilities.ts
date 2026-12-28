import { readWideViewport } from "../../../layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities";

import {
  layoutNameSchema,
  METRIC_LAYOUTS,
  TIMELINE_SCALES,
} from "./layout-names.constants";

import type {
  LayoutName,
  LayoutPick,
  MetricLayoutName,
  TimelineScale,
} from "./layout-names.types";

// 🌎 Public Functions

/**
 * The layout to show when the link names none: the table, which reads at a
 * phone's width, or the whole month on anything wider.
 */
export function getDefaultLayout(isWide: boolean): LayoutName {
  return isWide ? "calendar-month" : "table";
}

/**
 * Whether a layout reads only its events starting or ending on shown days: the week and the day.
 */
export function isEdgesLayout(layout: LayoutName | undefined): boolean {
  return layout === "calendar-week" || layout === "calendar-day";
}

/**
 * Whether a layout measures the events, drawing metrics and not the events.
 */
export function isMetricLayout(
  layout: LayoutName | undefined,
): layout is MetricLayoutName {
  return (
    layout !== undefined &&
    (METRIC_LAYOUTS as readonly string[]).includes(layout)
  );
}

/**
 * Whether a layout shows 366 days at most: the table, Charts and Totals.
 */
export function isYearBounded(layout: LayoutName | undefined): boolean {
  return layout === "table" || isMetricLayout(layout);
}

/**
 * Reads a value as a layout, or nothing.
 */
export function parseLayoutName(value: unknown): LayoutName | undefined {
  return layoutNameSchema.safeParse(value).data;
}

/**
 * What a row of the Layout menu shows: a layout, the timeline at a scale.
 */
export function readLayoutOption(slug: string): LayoutPick {
  for (const scale of TIMELINE_SCALES) {
    if (slug === toLayoutOptionSlug("timeline", scale)) {
      return { layout: "timeline", scale };
    }
  }

  return { layout: parseLayoutName(slug) };
}

/**
 * The layout the link names, else the one the page opens on; none without a page to measure.
 */
export function readOpeningLayout(
  named: LayoutName | undefined,
): LayoutName | undefined {
  const isWide = readWideViewport();

  return named ?? (isWide === undefined ? undefined : getDefaultLayout(isWide));
}

/**
 * The row of the Layout menu ticked for a layout, the timeline's by its scale.
 */
export function toLayoutOptionSlug(
  layout: LayoutName,
  scale: TimelineScale,
): string {
  return layout === "timeline" ? `timeline-${scale}` : layout;
}

// 🔏 Private Functions
