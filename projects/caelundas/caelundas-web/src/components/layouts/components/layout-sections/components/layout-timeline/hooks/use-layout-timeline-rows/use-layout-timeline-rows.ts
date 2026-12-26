import { useMemo } from "react";

import { useKeptGroups } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-kept-groups/use-kept-groups";

import { useRowLayout } from "./hooks/use-row-layout/use-row-layout";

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
  const { colorOf, events, expanded, failed, groupColors, grouping, groups } =
    options;

  // 🪝 Hooks
  // The groups last read stay drawn while a changed query reads its top level again, so the Gantt keeps its place.
  const { groups: shown } = useKeptGroups(groups);
  const { toCountColumns, toTimelineRows } = useRowLayout();
  const isGrouped = grouping.levels.length > 0;
  const { columns, rows } = useMemo(() => {
    const laid = toTimelineRows(
      { events, expanded, failed, groups: shown, isGrouped },
      { attributeColors: groupColors, colorOf },
    );

    return { columns: toCountColumns(laid.counts), rows: laid };
  }, [
    colorOf,
    events,
    expanded,
    failed,
    groupColors,
    isGrouped,
    shown,
    toCountColumns,
    toTimelineRows,
  ]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { columns, rows, shown };
}
