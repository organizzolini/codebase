import { useCallback } from "react";

import { TIMELINE_OVERSCAN } from "../../../components/layouts/layout-timeline/components/timeline-window/calendar-timeline-window.constants";
import { useVirtualWindow } from "../../layout-states/use-virtual-window/use-virtual-window";

import type {
  TimelineRowBox,
  TimelineViewport,
} from "../../../components/layouts/layout-timeline/components/timeline-window/calendar-timeline-window.types";
import type { TimelineBar } from "../../../components/layouts/layout-timeline/layout-timeline.types";
import type { UseTimelineWindowResult } from "./use-timeline-window.types";
import type { GanttEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the timeline window functions.
 */
export function useTimelineWindow(): UseTimelineWindowResult {
  // 🪝 Hooks
  const { getRowOffsets, getVirtualWindow } = useVirtualWindow();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Ids of rows on screen plus a few beyond each edge; `null` until laid out, when every row counts as visible.
   */
  const getVisibleTimelineRows = useCallback(
    (
      rows: readonly TimelineRowBox[],
      viewport: TimelineViewport,
    ): null | ReadonlySet<string> => {
      if (viewport.viewportHeight <= 0 || rows.length === 0) {
        return null;
      }

      const heights: number[] = [];

      // Loops rather than mapping callbacks keep the call stacks shallow.
      for (const row of rows) {
        heights.push(row.height);
      }

      const { end, start } = getVirtualWindow({
        offsets: getRowOffsets(heights),
        overscan: TIMELINE_OVERSCAN,
        scrollTop: viewport.scrollTop,
        viewportHeight: viewport.viewportHeight,
      });
      const ids = new Set<string>();

      for (const row of rows.slice(start, end)) {
        ids.add(row.id);
      }

      return ids;
    },
    [getRowOffsets, getVirtualWindow],
  );

  /**
   * Whether two sets of visible rows hold the same ids, so a scroll that
   * reveals no new row draws nothing again.
   */
  const isSameRowSet = useCallback(
    (
      left: null | ReadonlySet<string>,
      right: null | ReadonlySet<string>,
    ): boolean => {
      if (left === null || right === null) {
        return left === right;
      }

      return left.size === right.size && [...left].every((id) => right.has(id));
    },
    [],
  );

  /**
   * Bars of the visible rows only, or every bar while all rows count as visible.
   */
  const windowTimelineBars = useCallback(
    (
      bars: GanttEvent<TimelineBar>[],
      visible: null | ReadonlySet<string>,
    ): GanttEvent<TimelineBar>[] => {
      if (visible === null) {
        return bars;
      }

      return bars.filter((bar) => visible.has(bar.resourceId ?? ""));
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { getVisibleTimelineRows, isSameRowSet, windowTimelineBars };
}
