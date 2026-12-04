import type {
  TimelineBar,
  TimelineRows,
} from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { TimelineLayout } from "../../../components/calendar-display/calendar-timeline/components/timeline-lanes/calendar-timeline-lanes.types";
import type {
  GanttEvent,
  GanttResource,
  GanttScale,
} from "@codebase/presentation";

// 🏷️ Types

/**
 * The layout of the timeline's bars into lanes.
 */
export interface UseTimelineLanesResult {
  /**
   * Lays one row's bars out as the timeline draws them: markers that would overlap gathered into counts, then bars moved into lanes.
   */
  createTimelineLayout: (
    rows: TimelineRows,
    view: Readonly<{ scale: GanttScale; zoom: number }>,
  ) => TimelineLayout;
  /**
   * Moves a row's overlapping bars into lanes beneath it, each extra lane getting an untitled row.
   */
  packTimelineLanes: (
    resources: readonly GanttResource[],
    bars: readonly GanttEvent<TimelineBar>[],
    reach: number,
  ) => TimelineLayout;
  // TODO: Declare what the hook returns.
}
