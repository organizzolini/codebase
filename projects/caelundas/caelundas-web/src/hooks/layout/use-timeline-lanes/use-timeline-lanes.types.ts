import type { TimelineLayout } from "../../../components/layouts/layout-timeline/components/timeline-lanes/calendar-timeline-lanes.types";
import type {
  TimelineBar,
  TimelineRows,
} from "../../../components/layouts/layout-timeline/layout-timeline.types";
import type { TimelineScale } from "../use-layout-parameters/layout-names.types";
import type { GanttEvent, GanttResource } from "@codebase/presentation";

// 🏷️ Types

/**
 * What timeline lanes gives.
 */
export interface UseTimelineLanesResult {
  /**
   * Lays one row's bars out as the timeline draws them: markers.
   */
  createTimelineLayout: (
    rows: TimelineRows,
    view: Readonly<{ scale: TimelineScale; zoom: number }>,
  ) => TimelineLayout;
  /**
   * Moves a row's overlapping bars into lanes beneath it, so nothing.
   */
  packTimelineLanes: (
    resources: readonly GanttResource[],
    bars: readonly GanttEvent<TimelineBar>[],
    reach: number,
  ) => TimelineLayout;
}
