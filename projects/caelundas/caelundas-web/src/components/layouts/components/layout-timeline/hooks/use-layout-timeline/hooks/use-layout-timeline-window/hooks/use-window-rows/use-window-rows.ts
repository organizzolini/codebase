import { useCallback } from "react";

import { useVirtualWindow } from "../../../../../../components/event-cluster-dialog/components/virtual-list/hooks/use-virtual-window/use-virtual-window";

import { TIMELINE_OVERSCAN } from "./use-window-rows.constants";

import type { TimelineBar } from "../../../../../../components/event-timeline/event-timeline.types";
import type {
  TimelineRowBox,
  TimelineViewport,
  UseWindowRowsResult,
} from "./use-window-rows.types";
import type { GanttEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Picks the on-screen timeline rows plus a margin, and keeps only their bars.
 */
export function useWindowRows(): UseWindowRowsResult {
  // 🪝 Hooks
  const { getRowOffsets, getVirtualWindow } = useVirtualWindow();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * On-screen row ids plus a margin; `null` (all visible) before layout.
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
   * Whether two visible-row sets match, so unchanged scrolls skip redrawing.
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
   * Visible rows' bars only, or every bar while all are visible.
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
