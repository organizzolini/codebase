import { useCallback } from "react";

import { addCalendarDays } from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";
import { useTable } from "../../layout-database-table/use-table/use-table";
import { useEventRowHeight } from "../use-event-row-height/use-event-row-height";

import type { DayRange } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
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
  // The range of days from one day through another, one day when no last day is given.
  const getDayRange = useCallback(
    (from: string, timeZone: string, lastDay: string = from): DayRange => ({
      from,
      through: addCalendarDays(lastDay, 1),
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
  return { getDayRange, getRowHeight, getRowKey, listDayEvents };
}
