import { useCallback } from "react";

import { OPEN_EDGE_LABEL } from "../../../../../../../../../calendar-frame/events-api.constants";
import { COMPACT_SPAN } from "../../../../../../../../hooks/use-duration-span/use-duration-span.constants";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { TableColumn } from "../../../../layout-database-table.types";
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
  // An event's length in its largest units, "Instant", or an open edge's label.
  const formatEventDuration = useCallback(
    ({ durationMinutes }: CalendarEventRecord): string => {
      if (durationMinutes === null) {
        return OPEN_EDGE_LABEL;
      }

      return durationMinutes === 0
        ? "Instant"
        : formatDurationSpan(durationMinutes, COMPACT_SPAN);
    },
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
