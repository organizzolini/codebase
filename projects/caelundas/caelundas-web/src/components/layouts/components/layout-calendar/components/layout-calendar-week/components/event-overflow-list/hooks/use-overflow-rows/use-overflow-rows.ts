import { useCallback } from "react";

import { addCalendarDays } from "../../../../../../../../hooks/use-calendar-days/calendar-days.utilities";
import { useTable } from "../../../../../../../layout-database-table/hooks/use-table/use-table";
import { useEventRowHeight } from "../../../../../../../layout-timeline/components/event-cluster-dialog/hooks/use-event-row-height/use-event-row-height";

import type { CalendarEventRecord } from "../../../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { DayRange } from "../../../../../../../layout-database-table/layout-database-table.types";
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
  const { getDayListing } = useTable();
  const { getEventRowHeight } = useEventRowHeight();

  // 🏗 Setup
  // The range of the one day, through the day after it.
  const getDayRange = useCallback(
    (day: string, timeZone: string): DayRange => ({
      from: day,
      through: addCalendarDays(day, 1),
      timeZone,
    }),
    [],
  );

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
