import { useMemo } from "react";

import { TIMELINE_OVERSCAN } from "../../../components/calendar-display/calendar-timeline/components/timeline-window/calendar-timeline-window.constants";
import { useVirtualWindow } from "../../grid/use-virtual-window/use-virtual-window";

import type { TimelineBar } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type {
  TimelineRowBox,
  TimelineViewport,
} from "../../../components/calendar-display/calendar-timeline/components/timeline-window/calendar-timeline-window.types";
import type { UseTimelineWindowResult } from "./use-timeline-window.types";
import type { GanttEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Picks the timeline's rows and bars that are on screen.
 */
export function useTimelineWindow(): UseTimelineWindowResult {
  // 🪝 Hooks
  const { getRowOffsets, getVirtualWindow } = useVirtualWindow();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const getVisibleTimelineRows = (
      rows: readonly TimelineRowBox[],
      viewport: TimelineViewport,
    ): null | ReadonlySet<string> => {
      if (viewport.viewportHeight <= 0 || rows.length === 0) {
        return null;
      }

      const { end, start } = getVirtualWindow({
        offsets: getRowOffsets(rows.map((row) => row.height)),
        overscan: TIMELINE_OVERSCAN,
        scrollTop: viewport.scrollTop,
        viewportHeight: viewport.viewportHeight,
      });

      return new Set(rows.slice(start, end).map((row) => row.id));
    };
    const isSameRowSet = (
      left: null | ReadonlySet<string>,
      right: null | ReadonlySet<string>,
    ): boolean => {
      if (left === null || right === null) {
        return left === right;
      }

      return left.size === right.size && [...left].every((id) => right.has(id));
    };
    const windowTimelineBars = (
      bars: GanttEvent<TimelineBar>[],
      visible: null | ReadonlySet<string>,
    ): GanttEvent<TimelineBar>[] => {
      if (visible === null) {
        return bars;
      }

      return bars.filter((bar) => visible.has(bar.resourceId ?? ""));
    };

    return { getVisibleTimelineRows, isSameRowSet, windowTimelineBars };
  }, [getRowOffsets, getVirtualWindow]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
