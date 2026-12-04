import type { TimelineBar } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { GanttEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * The bars the timeline hands the Gantt.
 */
export interface UseShownBarsResult {
  /**
   * The bars of the rows on screen, or every bar until the rows are measured.
   */
  shownBars: GanttEvent<TimelineBar>[];
  // TODO: Declare what the hook returns.
}
