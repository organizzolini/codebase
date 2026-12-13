import { useCallback } from "react";

import { useDurationSpan } from "../../layout-database/use-metric-values/hooks/use-duration-span/use-duration-span";
import { useCalendarDays } from "../../query-data/use-calendar-days/use-calendar-days";
import { useTableCells } from "../use-table-cells/use-table-cells";

import { useTableCellText } from "./hooks/use-table-cell-text/use-table-cell-text";
import { useTableColumns } from "./hooks/use-table-columns/use-table-columns";
import { useTableRowList } from "./hooks/use-table-row-list/use-table-row-list";

import type { DayRange } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseTableResult } from "./use-table.types";

// 🧩 Hook

/**
 * Resolves the table's columns, widths and rows, and writes each event's cell text, time and day listing.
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
  const { getColumnWidth, getListLimit, getTableWidth, resolveColumns } =
    useTableColumns();
  const { formatEventDuration, getCellText } = useTableCellText({
    formatCellTime,
    formatDurationSpan,
    getTagCellText,
  });

  // 🏗 Setup
  /**
   * Orders two events by when they start.
   */
  const compareByStart = useCallback(
    (left: CalendarEventRecord, right: CalendarEventRecord): number =>
      left.start.getTime() - right.start.getTime(),
    [],
  );

  /**
   * The listing day and whether the event began earlier; `null` if none.
   */
  const getDayListing = useCallback(
    (
      record: CalendarEventRecord,
      range: DayRange,
    ): null | { day: string; ongoing: boolean } => {
      const { from, through, timeZone } = range;
      const startDay = formatCalendarDate(record.start, timeZone);
      // An end is not part of the event, so one ending at midnight does not
      // reach into the day that midnight begins.
      const ongoing =
        startDay < from &&
        formatCalendarDate(new Date(record.end.getTime() - 1), timeZone) >=
          from;
      const day = ongoing ? from : startDay;

      return day >= from && day < through ? { day, ongoing } : null;
    },
    [formatCalendarDate],
  );

  const { toTableRows } = useTableRowList({ compareByStart, getListLimit });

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
    toTableRows,
  };
}
