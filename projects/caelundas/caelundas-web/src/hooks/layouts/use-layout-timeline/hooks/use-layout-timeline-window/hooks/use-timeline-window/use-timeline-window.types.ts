import type { TimelineBar } from "../../../../../../../components/events/event-timeline/event-timeline.types";
import type { GanttEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * A timeline row's id and height, in draw order.
 */
export interface TimelineRowBox {
  height: number;
  id: string;
}

/**
 * Where the timeline's body is scrolled to and how tall it shows.
 */
export interface TimelineViewport {
  scrollTop: number;
  viewportHeight: number;
}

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
