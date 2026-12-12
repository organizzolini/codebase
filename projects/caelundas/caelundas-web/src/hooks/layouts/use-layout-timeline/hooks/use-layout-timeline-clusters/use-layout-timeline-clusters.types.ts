import type { TimelineBar } from "../../../../../components/events/event-timeline/event-timeline.types";
import type { GanttEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * The bars with their crowded markers gathered, and the time one marker covers.
 */
export interface UseLayoutTimelineClustersResult {
  bars: GanttEvent<TimelineBar>[];
  /**
   * How much time one marker's width covers, in milliseconds.
   */
  span: number;
}
