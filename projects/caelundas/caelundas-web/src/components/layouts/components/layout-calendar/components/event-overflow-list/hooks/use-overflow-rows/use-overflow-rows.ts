import { useCallback } from "react";

import { addCalendarDays } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useTable } from "../../../../../layout-sections/components/layout-database-table/hooks/use-table/use-table";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { DayRange } from "../../../../../layout-sections/components/layout-database-table/layout-database-table.types";
import type {
  OverflowRow,
  UseOverflowRowsResult,
} from "./use-overflow-rows.types";

// 🧩 Hook

/**
 * Gives a busy day's rows: the day's events in order, marked ongoing when begun earlier.
 */
export function useOverflowRows(): UseOverflowRowsResult {
  // 🪝 Hooks
  const { getDayListing } = useTable();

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
  return { listDayEvents };
}
