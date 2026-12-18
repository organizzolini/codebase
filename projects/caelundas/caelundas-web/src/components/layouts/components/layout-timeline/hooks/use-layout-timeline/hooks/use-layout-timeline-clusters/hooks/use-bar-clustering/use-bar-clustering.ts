import { useCallback, useMemo } from "react";

import {
  COLUMN_MINUTES,
  MARKER_REM,
  MINUTE_MILLISECONDS,
  TIMELINE_UNIT_WIDTHS,
} from "./use-bar-clustering.constants";

import type { TimelineScale } from "../../../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { TimelineBar } from "../../../../../../components/event-timeline/event-timeline.types";
import type { UseClusterRunResult } from "../use-cluster-run/use-cluster-run.types";
import type { UseBarClusteringResult } from "./use-bar-clustering.types";
import type { GanttEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gathers markers that would overlap at a scale and zoom into counting bars; made anew only when the bars, scale or zoom change.
 */
export function useBarClustering(
  bars: readonly GanttEvent<TimelineBar>[],
  view: Readonly<{ scale: TimelineScale; zoom: number }>,
  clusterRun: Readonly<UseClusterRunResult>,
): UseBarClusteringResult {
  const { scale, zoom } = view;
  const { collectRun, previewEvents, toCluster } = clusterRun;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Gathers a row's markers into runs, each starting within a marker's width.
   */
  const clusterRow = useCallback(
    (
      markers: readonly GanttEvent<TimelineBar>[],
      width: number,
    ): GanttEvent<TimelineBar>[] => {
      const runs: { end: number; markers: GanttEvent<TimelineBar>[] }[] = [];

      for (const marker of markers.toSorted(
        (left, right) => left.start.getTime() - right.start.getTime(),
      )) {
        let run = runs.at(-1);

        if (run === undefined || marker.start.getTime() >= run.end) {
          run = { end: marker.start.getTime() + width, markers: [] };
          runs.push(run);
        }

        run.markers.push(marker);
        run.end = Math.max(run.end, marker.end.getTime());
      }

      const drawn: GanttEvent<TimelineBar>[] = [];

      for (const run of runs) {
        const [first] = run.markers;

        if (first === undefined) {
          continue;
        }

        const data = collectRun(run.markers);

        drawn.push(
          toCluster(first, run.markers, {
            data,
            end: run.end,
            title: previewEvents(data.names),
          }),
        );
      }

      return drawn;
    },
    [collectRun, previewEvents, toCluster],
  );

  /**
   * Keeps spans, and gathers each row's overlapping markers into count bars.
   */
  const clusterTimelineBars = useCallback(
    (
      all: readonly GanttEvent<TimelineBar>[],
      width: number,
    ): GanttEvent<TimelineBar>[] => {
      const drawn: GanttEvent<TimelineBar>[] = [];
      const markersByRow = new Map<string, GanttEvent<TimelineBar>[]>();

      for (const bar of all) {
        if (bar.end.getTime() - bar.start.getTime() >= width) {
          drawn.push(bar);
        } else {
          const markers = markersByRow.get(bar.resourceId ?? "") ?? [];

          markers.push(bar);
          markersByRow.set(bar.resourceId ?? "", markers);
        }
      }

      for (const markers of markersByRow.values()) {
        drawn.push(...clusterRow(markers, width));
      }

      return drawn;
    },
    [clusterRow],
  );

  /**
   * Milliseconds one marker's width covers; markers closer than that cluster.
   */
  const getClusterSpan = useCallback(
    (at: TimelineScale, zoomed: number): number =>
      ((MARKER_REM * COLUMN_MINUTES[at]) /
        (TIMELINE_UNIT_WIDTHS[at] * zoomed)) *
      MINUTE_MILLISECONDS,
    [],
  );
  const { bars: clustered, span } = useMemo(() => {
    const width = getClusterSpan(scale, zoom);

    return { bars: clusterTimelineBars(bars, width), span: width };
  }, [bars, clusterTimelineBars, getClusterSpan, scale, zoom]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { bars: clustered, span };
}
