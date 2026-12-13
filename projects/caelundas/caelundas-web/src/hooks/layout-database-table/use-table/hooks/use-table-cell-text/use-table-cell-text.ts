import { useCallback } from "react";

import { COMPACT_SPAN } from "../../../../layout-database/use-metric-values/hooks/use-duration-span/use-duration-span.constants";

import type { TableColumn } from "../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  UseTableCellTextInput,
  UseTableCellTextResult,
} from "./use-table-cell-text.types";

// 🧩 Hook

/**
 * Writes what a cell says of an event: its name, time, length, or tags beneath the column's tag.
 */
export function useTableCellText(
  input: Readonly<UseTableCellTextInput>,
): UseTableCellTextResult {
  // 🪝 Hooks
  const { formatCellTime, formatDurationSpan, getTagCellText } = input;

  // 🏗 Setup
  // An event's length in its largest units, or "Instant".
  const formatEventDuration = useCallback(
    (record: CalendarEventRecord): string =>
      record.durationMinutes === 0
        ? "Instant"
        : formatDurationSpan(record.durationMinutes, COMPACT_SPAN),
    [formatDurationSpan],
  );

  // A cell's text: name, time, or tags beneath the column's tag.
  const getCellText = useCallback(
    (
      record: CalendarEventRecord,
      column: TableColumn,
      timeZone: string,
    ): string => {
      if (column.kind === "name") {
        return record.name;
      }

      if (column.kind === "group" || column.kind === "number") {
        return "";
      }

      if (column.kind === "tag") {
        return getTagCellText(record, column.prefix ?? "");
      }

      if (column.kind === "duration") {
        return formatEventDuration(record);
      }

      return formatCellTime(
        column.kind === "start" ? record.start : record.end,
        timeZone,
      );
    },
    [formatCellTime, formatEventDuration, getTagCellText],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { formatEventDuration, getCellText };
}
