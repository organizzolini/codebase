import { useCallback, useMemo } from "react";

import {
  COLUMN_MINUTES,
  MARKER_REM,
  MINUTE_MILLISECONDS,
  TIMELINE_UNIT_WIDTHS,
} from "../../../../../components/layouts/layout-timeline/components/timeline-clusters/calendar-timeline-clusters.constants";

import { useClusterRun } from "./hooks/use-cluster-run/use-cluster-run";

import type { TimelineBar } from "../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { TimelineScale } from "../../../../layout/use-layout-parameters/layout-names.types";
import type { UseBarClusteringResult } from "./use-bar-clustering.types";
import type { GanttEvent } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gathers the markers that would overlap at a scale and zoom into bars counting them: a run starting within one marker's width of its first becomes one cluster. Made anew only when the bars, scale or zoom change.
 */
export function useBarClustering(
  bars: readonly GanttEvent<TimelineBar>[],
  view: Readonly<{ scale: TimelineScale; zoom: number }>,
): UseBarClusteringResult {
  const { scale, zoom } = view;

  // 🪝 Hooks
  const { collectRun, previewEvents, toCluster } = useClusterRun();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Gathers one row's markers into runs, each starting within one marker's width of its first, and draws each run as one bar.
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
   * Draws a span as it is, and gathers the markers of each row that would overlap into bars counting them.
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
   * How much time one marker's width covers at a scale and zoom, in milliseconds; closer markers would overlap, so they cluster.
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
