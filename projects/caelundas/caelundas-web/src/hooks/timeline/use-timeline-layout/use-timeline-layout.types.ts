import type { TimelineRows } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { TimelineLayout } from "../../../components/calendar-display/calendar-timeline/components/timeline-lanes/calendar-timeline-lanes.types";
import type { GanttColumn } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the timeline draws from its events.
 */
export interface UseTimelineLayoutResult {
  /**
   * The tree panel's extra column of event counts.
   */
  columns: GanttColumn[];
  /**
   * The rows with their bars clustered and moved into lanes, so nothing draws over anything.
   */
  layout: TimelineLayout;
  /**
   * The events laid out as rows by the grouping and sort.
   */
  rows: TimelineRows;
  // TODO: Declare what the hook returns.
}
