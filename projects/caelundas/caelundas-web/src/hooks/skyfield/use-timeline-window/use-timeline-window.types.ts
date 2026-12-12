import type {
  TimelineRowBox,
  TimelineViewport,
} from "../../../components/layouts/layout-timeline/components/timeline-window/calendar-timeline-window.types";
import type { TimelineBar } from "../../../components/layouts/layout-timeline/layout-timeline.types";
import type { GanttEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * What timeline window gives.
 */
export interface UseTimelineWindowResult {
  /**
   * Ids of rows on screen plus a few beyond each edge.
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
   * Bars of the visible rows only, or every bar while all.
   */
  windowTimelineBars: (
    bars: GanttEvent<TimelineBar>[],
    visible: null | ReadonlySet<string>,
  ) => GanttEvent<TimelineBar>[];
}
