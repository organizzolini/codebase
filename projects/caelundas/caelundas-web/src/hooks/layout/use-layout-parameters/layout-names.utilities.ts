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
 * A text in lowercase, any other value as it is.
 */
export function toLowerText(value: unknown): unknown {
  return typeof value === "string" ? value.toLowerCase() : value;
}

// 🔏 Private Functions
