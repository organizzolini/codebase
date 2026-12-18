import { useBarClustering } from "./hooks/use-bar-clustering/use-bar-clustering";
import { useClusterRun } from "./hooks/use-cluster-run/use-cluster-run";

import type { TimelineScale } from "../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { TimelineBar } from "../../../../components/event-timeline/event-timeline.types";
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
  const clusterRun = useClusterRun();
  const { bars: clustered, span } = useBarClustering(
    bars,
    { scale, zoom },
    clusterRun,
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { bars: clustered, span };
}
