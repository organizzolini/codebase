import { readWideViewport } from "../../../../../../../layouts-skeleton/hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport.utilities";

import {
  layoutNameSchema,
  METRIC_LAYOUTS,
  timelineScaleSchema,
} from "./layout-names.constants";

import type {
  LayoutName,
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
 * Reads a value as a layout, or nothing; an old link may spell it in capitals.
 */
export function parseLayoutName(value: unknown): LayoutName | undefined {
  return layoutNameSchema.safeParse(toLowerText(value)).data;
}

/**
 * Reads a value as a timeline scale, or nothing when it names none.
 */
export function parseTimelineScale(value: unknown): TimelineScale | undefined {
  return timelineScaleSchema.safeParse(toLowerText(value)).data;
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
 * A text in lowercase, any other value as it is.
 */
export function toLowerText(value: unknown): unknown {
  return typeof value === "string" ? value.toLowerCase() : value;
}

// 🔏 Private Functions
