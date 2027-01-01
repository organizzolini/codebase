import type { SkyfieldProjectionName } from "../../../skyfield/hooks/use-skyfield/skyfield.types";
import type {
  LAYOUT_NAMES,
  METRIC_LAYOUTS,
  PAGED_LAYOUTS,
  TIMELINE_SCALES,
} from "./layout-names.constants";

// 🏷️ Types

/**
 * A view the event calendar draws; the rest are the app's.
 */
export type GridLayoutName = Exclude<
  LayoutName,
  "skyfield" | "timeline" | MetricLayoutName | PagedLayoutName
>;

/**
 * A layout whose days are drawn by the hour.
 */
export type HourLayoutName = "calendar-day" | "calendar-week";

/**
 * A link layout name; the constants list defines the layouts.
 */
export type LayoutName = (typeof LAYOUT_NAMES)[number];

/**
 * What a pick shows; scale is the timeline's, projection the skyfield's.
 */
export interface LayoutPick {
  layout: LayoutName | undefined;
  projection?: SkyfieldProjectionName | undefined;
  scale?: TimelineScale;
}

/**
 * A layout of metrics about the events, not the events.
 */
export type MetricLayoutName = (typeof METRIC_LAYOUTS)[number];

/**
 * A layout listing the events a page at a time.
 */
export type PagedLayoutName = (typeof PAGED_LAYOUTS)[number];

/**
 * A span the timeline shows at once, as the link names it.
 */
export type TimelineScale = (typeof TIMELINE_SCALES)[number];
