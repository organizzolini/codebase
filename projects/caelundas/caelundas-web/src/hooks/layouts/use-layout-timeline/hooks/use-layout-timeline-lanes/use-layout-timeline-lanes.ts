import { useLanePacking } from "./hooks/use-lane-packing/use-lane-packing";
import { LABELLED_REACH } from "./use-layout-timeline-lanes.constants";

import type { TimelineBar } from "../../../../../components/events/event-timeline/event-timeline.types";
import type {
  UseLayoutTimelineLanesResult,
  UseLayoutTimelineLanesView,
} from "./use-layout-timeline-lanes.types";
import type { GanttEvent, GanttResource } from "@codebase/presentation";

// 🧩 Hook

/**
 * Moves each row's overlapping bars into lanes beneath it so nothing overlaps; remade only when the rows or bars change.
 */
export function useLayoutTimelineLanes(
  resources: readonly GanttResource[],
  bars: readonly GanttEvent<TimelineBar>[],
  view: Readonly<UseLayoutTimelineLanesView>,
): UseLayoutTimelineLanesResult {
  const { scale, span } = view;

  // 🪝 Hooks
  // A day's markers hold their lane for the title beside them.
  const { layout } = useLanePacking(
    resources,
    bars,
    scale === "day" ? span * LABELLED_REACH : span,
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { layout };
}
