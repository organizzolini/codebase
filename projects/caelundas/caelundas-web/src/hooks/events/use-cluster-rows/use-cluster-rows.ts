import { useMemo } from "react";

import { useEventRowHeight } from "../use-event-row-height/use-event-row-height";

import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseClusterRowsResult } from "./use-cluster-rows.types";

// 🧩 Hook

/**
 * Names and sizes the rows of a cluster's event list.
 */
export function useClusterRows(): UseClusterRowsResult {
  // 🪝 Hooks

  const { getEventRowHeight } = useEventRowHeight();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Names a row by its event.
     */
    const getEventRowKey = (record: CalendarEventRecord): string => {
      return record.id;
    };
    const getRowHeight = (
      record: CalendarEventRecord,
      width: number,
    ): number => {
      return getEventRowHeight(record.tags, width);
    };

    return { getEventRowKey, getRowHeight };
  }, [getEventRowHeight]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
