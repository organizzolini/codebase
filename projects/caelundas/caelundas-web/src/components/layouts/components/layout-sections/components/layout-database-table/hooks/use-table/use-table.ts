import { useCallback } from "react";

import {
  OPEN_END,
  OPEN_START,
} from "../../../../../../../calendar-frame/events-api.constants";
import { useCalendarDays } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { useDurationSpan } from "../../../../../../hooks/use-duration-span/use-duration-span";

import { useTableCellText } from "./hooks/use-table-cell-text/use-table-cell-text";
import { useTableCells } from "./hooks/use-table-cells/use-table-cells";
import { useTableColumns } from "./hooks/use-table-columns/use-table-columns";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { DayRange } from "../../layout-database-table.types";
import type { UseTableResult } from "./use-table.types";

// 🧩 Hook

/**
 * Resolves the table's columns and widths, and writes each event's cell text, time and day listing.
 */
export function useTable(): UseTableResult {
  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const { formatDurationSpan } = useDurationSpan();
  const {
    formatCellTime,
    getTagCellEntries,
    getTagCellText,
    isPositionColumn,
    isTimeColumn,
  } = useTableCells();
  const { getColumnWidth, getTableWidth, resolveColumns } = useTableColumns();
  const { formatEventDuration, getCellText } = useTableCellText({
    formatCellTime,
    formatDurationSpan,
    getTagCellText,
  });

  // 🏗 Setup
  /**
   * The listing day and whether the event began earlier; `null` if none.
   */
  const getDayListing = useCallback(
    (
      record: CalendarEventRecord,
      range: DayRange,
    ): null | { day: string; ongoing: boolean } => {
      const { from, through, timeZone } = range;
      const startDay = formatCalendarDate(record.start ?? OPEN_START, timeZone);
      // An end is not part of the event, so one ending at midnight does not
      // reach into the day that midnight begins.
      const ongoing =
        startDay < from &&
        formatCalendarDate(
          new Date((record.end ?? OPEN_END).getTime() - 1),
          timeZone,
        ) >= from;
      const day = ongoing ? from : startDay;

      return day >= from && day < through ? { day, ongoing } : null;
    },
    [formatCalendarDate],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    formatCellTime,
    formatEventDuration,
    getCellText,
    getColumnWidth,
    getDayListing,
    getTableWidth,
    getTagCellEntries,
    isPositionColumn,
    isTimeColumn,
    resolveColumns,
  };
}
