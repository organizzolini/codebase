import { useBarClustering } from "./hooks/use-bar-clustering/use-bar-clustering";

import type { TimelineBar } from "../../../components/layouts/layout-timeline/layout-timeline.types";
import type { TimelineScale } from "../../layout/use-layout-parameters/layout-names.types";
import type { UseLayoutTimelineClustersResult } from "./use-layout-timeline-clusters.types";
import type { GanttEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gathers the markers that would overlap at a scale and zoom into counts, made anew only when the bars, scale or zoom change.
 */
export function useLayoutTimelineClusters(
  bars: readonly GanttEvent<TimelineBar>[],
  view: Readonly<{ scale: TimelineScale; zoom: number }>,
): UseLayoutTimelineClustersResult {
  const { scale, zoom } = view;

  // 🪝 Hooks
  const { bars: clustered, span } = useBarClustering(bars, { scale, zoom });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { bars: clustered, span };
}
