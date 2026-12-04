import type { TimelineBar } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { GanttEvent, GanttScale } from "@codebase/presentation";

// 🏷️ Types

/**
 * Gathers the timeline's markers that would overlap into bars counting them.
 */
export interface UseTimelineClustersResult {
  /**
   * Gathers markers that would overlap into bars counting them; a run starting within one marker's width of the first becomes a cluster.
   */
  clusterTimelineBars: (
    bars: readonly GanttEvent<TimelineBar>[],
    span: number,
  ) => GanttEvent<TimelineBar>[];
  /**
   * How much time one marker's width covers at a scale and zoom, in milliseconds; closer markers would overlap, so they cluster.
   */
  getClusterSpan: (scale: GanttScale, zoom: number) => number;
  // TODO: Declare what the hook returns.
}
