import { useMemo } from "react";

import {
  COLUMN_MINUTES,
  MARKER_REM,
  MINUTE_MILLISECONDS,
  TIMELINE_UNIT_WIDTHS,
} from "../../../components/calendar-display/calendar-timeline/components/timeline-clusters/calendar-timeline-clusters.constants";
import { useClusterRuns } from "../use-cluster-runs/use-cluster-runs";

import type { TimelineBar } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { UseTimelineClustersResult } from "./use-timeline-clusters.types";
import type { GanttEvent, GanttScale } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gathers the timeline's markers that would overlap into bars counting them.
 */
export function useTimelineClusters(): UseTimelineClustersResult {
  // 🪝 Hooks
  const { collectRun, previewEvents, toCluster } = useClusterRuns();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Gathers one row's markers into runs, each starting within one marker's width of its first, and draws each run as one bar.
     */
    const clusterRow = (
      markers: readonly GanttEvent<TimelineBar>[],
      span: number,
    ): GanttEvent<TimelineBar>[] => {
      const runs: { end: number; markers: GanttEvent<TimelineBar>[] }[] = [];

      for (const marker of markers.toSorted(
        (left, right) => left.start.getTime() - right.start.getTime(),
      )) {
        let run = runs.at(-1);

        if (run === undefined || marker.start.getTime() >= run.end) {
          run = { end: marker.start.getTime() + span, markers: [] };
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
    };
    /**
     * Gathers markers that would overlap into bars counting them; a run starting within one marker's width of the first becomes a cluster.
     */
    const clusterTimelineBars = (
      bars: readonly GanttEvent<TimelineBar>[],
      span: number,
    ): GanttEvent<TimelineBar>[] => {
      const drawn: GanttEvent<TimelineBar>[] = [];
      const markersByRow = new Map<string, GanttEvent<TimelineBar>[]>();

      for (const bar of bars) {
        if (bar.end.getTime() - bar.start.getTime() >= span) {
          drawn.push(bar);
        } else {
          const markers = markersByRow.get(bar.resourceId ?? "") ?? [];

          markers.push(bar);
          markersByRow.set(bar.resourceId ?? "", markers);
        }
      }

      for (const markers of markersByRow.values()) {
        drawn.push(...clusterRow(markers, span));
      }

      return drawn;
    };
    /**
     * How much time one marker's width covers at a scale and zoom, in milliseconds; closer markers would overlap, so they cluster.
     */
    const getClusterSpan = (scale: GanttScale, zoom: number): number => {
      return (
        ((MARKER_REM * COLUMN_MINUTES[scale]) /
          (TIMELINE_UNIT_WIDTHS[scale] * zoom)) *
        MINUTE_MILLISECONDS
      );
    };

    return { clusterTimelineBars, getClusterSpan };
  }, [collectRun, previewEvents, toCluster]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
