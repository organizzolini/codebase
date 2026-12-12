import type { TimelineBar } from "../../../../../components/events/event-timeline/event-timeline.types";
import type { GanttEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * What visible bars gives.
 */
export interface UseLayoutTimelineWindowResult {
  /**
   * Sets the body whose scroll and size decide the rows in view.
   */
  setContainer: (container: HTMLDivElement | null) => void;
  /**
   * The bars of the rows in view, or every bar until the rows are measured.
   */
  shownBars: GanttEvent<TimelineBar>[];
}
