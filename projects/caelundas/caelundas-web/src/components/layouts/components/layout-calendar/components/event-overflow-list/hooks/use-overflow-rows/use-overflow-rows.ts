import { useCallback } from "react";

import { useEventRowHeight } from "../../../../../../../layout-timeline/components/event-cluster-dialog/hooks/use-event-row-height/use-event-row-height";
import { useTable } from "../../../../../layout-database-table/hooks/use-table/use-table";

import type { CalendarEventRecord } from "../../../../../../../query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  OverflowRow,
  UseOverflowRowsResult,
} from "./use-overflow-rows.types";

// 🧩 Hook

/**
 * Gives a busy day's rows: the day's events in order, with each row's key and height.
 */
export function useOverflowRows(): UseOverflowRowsResult {
  // 🪝 Hooks
  const { getDayListing, getDayRange } = useTable();
  const { getEventRowHeight } = useEventRowHeight();

  // 🏗 Setup

  // 💪 Handlers
  const getRowKey = useCallback(
    (row: { record: CalendarEventRecord }): string => row.record.id,
    [],
  );
  const getRowHeight = useCallback(
    (row: Readonly<{ record: CalendarEventRecord }>, width: number): number =>
      getEventRowHeight(row.record.tags, width),
    [getEventRowHeight],
  );
  const listDayEvents = useCallback(
    (
      events: readonly CalendarEventRecord[],
      day: string,
      timeZone: string,
    ): OverflowRow[] => {
      const range = getDayRange(day, timeZone);
      const rows: OverflowRow[] = [];

      for (const record of events) {
        const listing = getDayListing(record, range);

        if (listing !== null) {
          rows.push({ ongoing: listing.ongoing, record });
        }
      }

      return rows;
    },
    [getDayListing, getDayRange],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { getRowHeight, getRowKey, listDayEvents };
}
