import { useMemo } from "react";

import { useTimeline } from "./hooks/use-timeline/use-timeline";

import type {
  UseLayoutTimelineRowsOptions,
  UseLayoutTimelineRowsResult,
} from "./use-layout-timeline-rows.types";

// 🧩 Hook

/**
 * Lays the events out as the timeline's rows, bars and count column, made anew only when the events or the groups read change.
 */
export function useLayoutTimelineRows(
  options: Readonly<UseLayoutTimelineRowsOptions>,
): UseLayoutTimelineRowsResult {
  const { colorOf, events, expanded, groupColors, grouping, groups } = options;

  // 🪝 Hooks
  const { toCountColumns, toTimelineRows } = useTimeline();
  const isGrouped = grouping.length > 0;
  const { columns, rows } = useMemo(() => {
    const laid = toTimelineRows(
      { events, expanded, groups, isGrouped },
      { colorOf, tagColors: groupColors },
    );

    return { columns: toCountColumns(laid.counts), rows: laid };
  }, [
    colorOf,
    events,
    expanded,
    groupColors,
    groups,
    isGrouped,
    toCountColumns,
    toTimelineRows,
  ]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { columns, rows };
}
