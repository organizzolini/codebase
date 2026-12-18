import { useCallback } from "react";

import { useEventRowHeight } from "../use-event-row-height/use-event-row-height";

import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { UseClusterRowsResult } from "./use-cluster-rows.types";

// 🧩 Hook

/**
 * Gives a cluster list's row key and height, each row one event's.
 */
export function useClusterRows(): UseClusterRowsResult {
  // 🪝 Hooks
  const { getEventRowHeight } = useEventRowHeight();

  // 🏗 Setup

  // 💪 Handlers
  const getRowKey = useCallback(
    (record: CalendarEventRecord): string => record.id,
    [],
  );
  const getRowHeight = useCallback(
    (record: CalendarEventRecord, width: number): number =>
      getEventRowHeight(record.tags, width),
    [getEventRowHeight],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { getRowHeight, getRowKey };
}
