import {
  layoutNameSchema,
  METRIC_LAYOUTS,
  RETIRED_LAYOUTS,
  timelineScaleSchema,
} from "./layout-names.constants";

import type {
  GridLayoutName,
  LayoutName,
  MetricLayoutName,
  TimelineScale,
} from "./layout-names.types";
import type { CalendarView } from "@codebase/presentation";

/**
 * The layout to show when the link names none: the table, which reads at a
 * phone's width, or the whole month on anything wider.
 */
export function getDefaultLayout(isWide: boolean): LayoutName {
  return isWide ? "month" : "table";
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
 * Reads a value as a layout, or nothing; a retired layout's name opens its replacement.
 */
export function parseLayoutName(value: unknown): LayoutName | undefined {
  const name =
    typeof value === "string" ? (RETIRED_LAYOUTS[value] ?? value) : value;

  return layoutNameSchema.safeParse(name).data;
}

/**
 * Reads a value as a timeline scale, or nothing when it names none.
 */
export function parseTimelineScale(value: unknown): TimelineScale | undefined {
  return timelineScaleSchema.safeParse(value).data;
}

/**
 * The calendar's view for one of the app's; the table, timeline and metric layouts have none.
 */
export function toEventCalendarView(view: GridLayoutName): CalendarView {
  return view;
}
