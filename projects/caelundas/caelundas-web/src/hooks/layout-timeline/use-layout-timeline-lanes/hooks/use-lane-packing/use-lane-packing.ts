import { useCallback, useMemo } from "react";

import type { TimelineLayout } from "../../../../../components/layouts/layout-timeline/components/timeline-lanes/calendar-timeline-lanes.types";
import type { TimelineBar } from "../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { UseLanePackingResult } from "./use-lane-packing.types";
import type { GanttEvent, GanttResource } from "@codebase/presentation";

// 🧩 Hook

/**
 * Moves a row's overlapping bars into lanes beneath it, so nothing draws over anything; each extra lane gets an untitled row. Made anew only when the rows, bars or reach change.
 */
export function useLanePacking(
  resources: readonly GanttResource[],
  bars: readonly GanttEvent<TimelineBar>[],
  reach: number,
): UseLanePackingResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Copies the rows with a row for each lane a row needs beyond its first, placed straight after it.
   */
  const addLaneRows = useCallback(
    (
      rows: readonly GanttResource[],
      laneCounts: ReadonlyMap<string, number>,
    ): GanttResource[] => {
      const copy: GanttResource[] = [];
      const pending = [{ source: rows, target: copy }];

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
    },
    [],
  );

  /**
   * Puts each bar of a row, already in start order, in the first lane free by then, and says how many lanes that took.
   */
  const assignLanes = useCallback(
    (
      rowId: string,
      row: readonly GanttEvent<TimelineBar>[],
      span: number,
    ): { bars: GanttEvent<TimelineBar>[]; count: number } => {
      const packed: GanttEvent<TimelineBar>[] = [];
      const lanes: number[] = [];

      for (const bar of row) {
        const start = bar.start.getTime();
        let lane = 0;

        // A loop rather than a search callback keeps the call stacks shallow.
        while (lane < lanes.length && (lanes[lane] ?? 0) > start) {
          lane += 1;
        }

        lanes[lane] = Math.max(bar.end.getTime(), start + span);
        packed.push(
          lane === 0 ? bar : { ...bar, resourceId: `${rowId}#${String(lane)}` },
        );
      }

      return { bars: packed, count: lanes.length };
    },
    [],
  );
  const layout = useMemo((): TimelineLayout => {
    const byRow = new Map<string, GanttEvent<TimelineBar>[]>();

    for (const bar of bars) {
      const rowId = bar.resourceId ?? "";
      const row = byRow.get(rowId) ?? [];

      row.push(bar);
      byRow.set(rowId, row);
    }

    const placed: GanttEvent<TimelineBar>[] = [];
    const laneCounts = new Map<string, number>();

    for (const [rowId, row] of byRow) {
      const lanes = assignLanes(
        rowId,
        row.toSorted(
          (left, right) => left.start.getTime() - right.start.getTime(),
        ),
        reach,
      );

      placed.push(...lanes.bars);
      laneCounts.set(rowId, lanes.count);
    }

    return { bars: placed, resources: addLaneRows(resources, laneCounts) };
  }, [addLaneRows, assignLanes, bars, reach, resources]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { layout };
}
