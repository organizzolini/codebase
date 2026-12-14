import { useMemo } from "react";

import { createEventGroupFields } from "../../../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities";

import { useRowLayout } from "./hooks/use-row-layout/use-row-layout";

import type {
  UseLayoutTimelineRowsOptions,
  UseLayoutTimelineRowsResult,
} from "./use-layout-timeline-rows.types";

// 🧩 Hook

/**
 * Lays the events out as the timeline's rows, bars and count column, made anew only when the events or their grouping change.
 */
export function useLayoutTimelineRows(
  options: Readonly<UseLayoutTimelineRowsOptions>,
): UseLayoutTimelineRowsResult {
  const { events, facets, groupColors, grouping, groupOrder } = options;

  // 🪝 Hooks
  const { toCountColumns, toTimelineRows } = useRowLayout();
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);
  const { columns, rows } = useMemo(() => {
    const laid = toTimelineRows(events, grouping, {
      fields,
      groupOrder,
      tagColors: groupColors,
    });

    return { columns: toCountColumns(laid.counts), rows: laid };
  }, [
    events,
    fields,
    groupColors,
    groupOrder,
    grouping,
    toCountColumns,
    toTimelineRows,
  ]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { columns, rows };
}
