import { useCallback } from "react";

import { NAMED_DURATIONS } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-event-format/calendar-format.constants";
import { COMPACT_SPAN } from "../../../../../../../../hooks/use-duration-span/use-duration-span.constants";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { TableColumn } from "../../../../layout-database-table.types";
import type {
  UseTableCellTextInput,
  UseTableCellTextResult,
} from "./use-table-cell-text.types";

// 🧩 Hook

/**
 * Writes what a cell says of an event: its name, time, length, or values of the column's field.
 */
export function useTableCellText(
  input: Readonly<UseTableCellTextInput>,
): UseTableCellTextResult {
  // 🪝 Hooks
  const { formatCellTime, formatDurationSpan, getAttributeCellText } = input;

  // 🏗 Setup
  // An event's length in its largest units, or its name, such as "Instant".
  const formatEventDuration = useCallback(
    (record: CalendarEventRecord): string =>
      NAMED_DURATIONS.get(record.durationMinutes) ??
      formatDurationSpan(record.durationMinutes, COMPACT_SPAN),
    [formatDurationSpan],
  );

  // A cell's text: name, time, or values of the column's field.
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

      if (column.kind === "attribute") {
        return getAttributeCellText(record, column.prefix ?? "");
      }

      if (column.kind === "duration") {
        return formatEventDuration(record);
      }

      return formatCellTime(
        column.kind === "start" ? record.start : record.end,
        timeZone,
      );
    },
    [formatCellTime, formatEventDuration, getAttributeCellText],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { formatEventDuration, getCellText };
}
