import { useMemo } from "react";

import {
  getDayListing,
  getDayRange,
} from "../../../components/calendar-display/calendar-table/calendar-table.utilities";
import { useGroupNames } from "../../query/use-event-groups/hooks/use-group-names/use-group-names";
import { useEventRowHeight } from "../use-event-row-height/use-event-row-height";

import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseOverflowRowsResult } from "./use-overflow-rows.types";

// 🧩 Hook

/**
 * Lists, names and sizes the rows of a day's overflow list.
 */
export function useOverflowRows(): UseOverflowRowsResult {
  // 🪝 Hooks
  const { compareNatural } = useGroupNames();

  const { getEventRowHeight } = useEventRowHeight();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Names a row by its event.
     */
    const getEventRowKey = (row: { record: CalendarEventRecord }): string => {
      return row.record.id;
    };
    const getRowHeight = (
      row: Readonly<{ record: CalendarEventRecord }>,
      width: number,
    ): number => {
      return getEventRowHeight(row.record.tags, width);
    };
    /**
     * Orders events by when they begin, then by name.
     */
    const compareStarts = (
      left: CalendarEventRecord,
      right: CalendarEventRecord,
    ): number => {
      return (
        left.start.getTime() - right.start.getTime() ||
        compareNatural(left.name, right.name)
      );
    };
    const listDayEvents = (
      events: readonly CalendarEventRecord[],
      day: string,
      timeZone: string,
    ): { ongoing: boolean; record: CalendarEventRecord }[] => {
      const range = getDayRange(day, timeZone, 1);
      const rows: { ongoing: boolean; record: CalendarEventRecord }[] = [];

      for (const record of events.toSorted(compareStarts)) {
        const listing = getDayListing(record, range);

        if (listing !== null) {
          rows.push({ ongoing: listing.ongoing, record });
        }
      }

      return rows;
    };

    return { getEventRowKey, getRowHeight, listDayEvents };
  }, [getEventRowHeight, compareNatural, getDayListing, getDayRange]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
