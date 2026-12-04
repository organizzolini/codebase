import type { TimelineBar } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type {
  TimelineRowBox,
  TimelineViewport,
} from "../../../components/calendar-display/calendar-timeline/components/timeline-window/calendar-timeline-window.types";
import type { GanttEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * The timeline's window onto the rows and bars on screen.
 */
export interface UseTimelineWindowResult {
  /**
   * Ids of rows on screen plus a few beyond each edge; `null` until laid out.
   */
  getVisibleTimelineRows: (
    rows: readonly TimelineRowBox[],
    viewport: TimelineViewport,
  ) => null | ReadonlySet<string>;
  /**
   * Whether two sets of visible rows hold the same ids.
   */
  isSameRowSet: (
    left: null | ReadonlySet<string>,
    right: null | ReadonlySet<string>,
  ) => boolean;
  /**
   * Bars of the visible rows only, or every bar while all rows count as visible.
   */
  windowTimelineBars: (
    bars: GanttEvent<TimelineBar>[],
    visible: null | ReadonlySet<string>,
  ) => GanttEvent<TimelineBar>[];
  // TODO: Declare what the hook returns.
}
