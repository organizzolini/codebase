import { useMemo } from "react";

import { LABELLED_REACH } from "../../../components/calendar-display/calendar-timeline/components/timeline-lanes/calendar-timeline-lanes.constants";
import { useTimelineClusters } from "../use-timeline-clusters/use-timeline-clusters";

import type {
  TimelineBar,
  TimelineRows,
} from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { TimelineLayout } from "../../../components/calendar-display/calendar-timeline/components/timeline-lanes/calendar-timeline-lanes.types";
import type { UseTimelineLanesResult } from "./use-timeline-lanes.types";
import type {
  GanttEvent,
  GanttResource,
  GanttScale,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * Moves the timeline's overlapping bars into lanes, so nothing draws over anything.
 */
export function useTimelineLanes(): UseTimelineLanesResult {
  // 🪝 Hooks
  const { clusterTimelineBars, getClusterSpan } = useTimelineClusters();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const addLaneRows = (
      resources: readonly GanttResource[],
      laneCounts: ReadonlyMap<string, number>,
    ): GanttResource[] => {
      const copy: GanttResource[] = [];
      const pending = [{ source: resources, target: copy }];

      for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
        for (const node of next.source) {
          const children: GanttResource[] = [];

          next.target.push({ ...node, children });

          if (node.children !== undefined && node.children.length > 0) {
            pending.push({ source: node.children, target: children });
            continue;
          }

          for (let lane = 1; lane < (laneCounts.get(node.id) ?? 1); lane += 1) {
            next.target.push({
              children: [],
              id: `${node.id}#${String(lane)}`,
              title: "",
            });
          }
        }
      }

      return copy;
    };
    const assignLanes = (
      rowId: string,
      row: readonly GanttEvent<TimelineBar>[],
      reach: number,
    ): { bars: GanttEvent<TimelineBar>[]; count: number } => {
      const bars: GanttEvent<TimelineBar>[] = [];
      const lanes: number[] = [];

      for (const bar of row.toSorted(
        (left, right) => left.start.getTime() - right.start.getTime(),
      )) {
        const start = bar.start.getTime();
        const free = lanes.findIndex((end) => end <= start);
        const lane = free === -1 ? lanes.length : free;

        lanes[lane] = Math.max(bar.end.getTime(), start + reach);
        bars.push(
          lane === 0 ? bar : { ...bar, resourceId: `${rowId}#${String(lane)}` },
        );
      }

      return { bars, count: lanes.length };
    };
    const packTimelineLanes = (
      resources: readonly GanttResource[],
      bars: readonly GanttEvent<TimelineBar>[],
      reach: number,
    ): TimelineLayout => {
      const byRow = new Map<string, GanttEvent<TimelineBar>[]>();

      for (const bar of bars) {
        const rowId = bar.resourceId ?? "";
        const row = byRow.get(rowId) ?? [];

        row.push(bar);
        byRow.set(rowId, row);
      }

      const packed: GanttEvent<TimelineBar>[] = [];
      const laneCounts = new Map<string, number>();

      for (const [rowId, row] of byRow) {
        const lanes = assignLanes(rowId, row, reach);

        packed.push(...lanes.bars);
        laneCounts.set(rowId, lanes.count);
      }

      return { bars: packed, resources: addLaneRows(resources, laneCounts) };
    };
    const createTimelineLayout = (
      rows: TimelineRows,
      view: Readonly<{ scale: GanttScale; zoom: number }>,
    ): TimelineLayout => {
      const span = getClusterSpan(view.scale, view.zoom);

      return packTimelineLanes(
        rows.resources,
        clusterTimelineBars(rows.events, span),
        view.scale === "day" ? span * LABELLED_REACH : span,
      );
    };

    return { createTimelineLayout, packTimelineLanes };
  }, [clusterTimelineBars, getClusterSpan]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
