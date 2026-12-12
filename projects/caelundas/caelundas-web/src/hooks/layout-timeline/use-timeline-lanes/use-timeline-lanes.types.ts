import type { TimelineLayout } from "../../../components/layouts/layout-timeline/components/timeline-lanes/calendar-timeline-lanes.types";
import type { TimelineBar } from "../../../components/layouts/layout-timeline/layout-timeline.types";
import type { GanttEvent, GanttResource } from "@codebase/presentation";

// 🏷️ Types

/**
 * What timeline lanes gives.
 */
export interface UseTimelineLanesResult {
  /**
   * Moves a row's overlapping bars into lanes beneath it, so nothing.
   */
  packTimelineLanes: (
    resources: readonly GanttResource[],
    bars: readonly GanttEvent<TimelineBar>[],
    reach: number,
  ) => TimelineLayout;
}
