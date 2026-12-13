import type { TimelineBar } from "../../../../../components/events/event-timeline/event-timeline.types";
import type { TimelineScale } from "../../../use-layout-parameters/layout-names.types";
import type { GanttEvent, GanttResource } from "@codebase/presentation";

// 🏷️ Types

/**
 * The timeline's rows and bars, with overlapping bars moved to lanes.
 */
export interface TimelineLayout {
  bars: GanttEvent<TimelineBar>[];
  resources: GanttResource[];
}

/**
 * The rows and bars with overlaps in lanes; stable until they change.
 */
export interface UseLayoutTimelineLanesResult {
  layout: TimelineLayout;
}

/**
 * The lanes' scale, and the time one marker covers there.
 */
export interface UseLayoutTimelineLanesView {
  scale: TimelineScale;
  /**
   * How much time one marker's width covers, in milliseconds.
   */
  span: number;
}
