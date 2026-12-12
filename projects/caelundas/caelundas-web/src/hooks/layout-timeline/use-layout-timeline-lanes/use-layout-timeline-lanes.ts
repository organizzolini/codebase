import { useMemo } from "react";

import { LABELLED_REACH } from "../../../components/layouts/layout-timeline/components/timeline-lanes/calendar-timeline-lanes.constants";
import { useTimelineLanes } from "../use-timeline-lanes/use-timeline-lanes";

import type { TimelineBar } from "../../../components/layouts/layout-timeline/layout-timeline.types";
import type {
  UseLayoutTimelineLanesResult,
  UseLayoutTimelineLanesView,
} from "./use-layout-timeline-lanes.types";
import type { GanttEvent, GanttResource } from "@codebase/presentation";

// 🧩 Hook

/**
 * Moves the overlapping bars of each row into lanes beneath it, so nothing is drawn over anything; made anew only when the rows or bars change.
 */
export function useLayoutTimelineLanes(
  resources: readonly GanttResource[],
  bars: readonly GanttEvent<TimelineBar>[],
  view: Readonly<UseLayoutTimelineLanesView>,
): UseLayoutTimelineLanesResult {
  const { scale, span } = view;

  // 🪝 Hooks
  const { packTimelineLanes } = useTimelineLanes();
  // A day's markers hold their lane for the title beside them.
  const layout = useMemo(
    () =>
      packTimelineLanes(
        resources,
        bars,
        scale === "day" ? span * LABELLED_REACH : span,
      ),
    [bars, packTimelineLanes, resources, scale, span],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { bars: layout.bars, resources: layout.resources };
}
