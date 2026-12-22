import { useCallback } from "react";

import {
  NAME_SEPARATOR,
  OPEN_EDGE_LABEL,
  PATH_SEPARATOR,
} from "../../../../../../../../../calendar-frame/events-api.constants";
import { TIME_FORMATS } from "../../../../layout-database-table.constants";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type {
  TableColumn,
  TagCellEntry,
} from "../../../../layout-database-table.types";
import type { UseTableCellsResult } from "./use-table-cells.types";

// 🧩 Hook

/**
 * Gives what the table writes in a cell: its times and tags, and which columns lead or show a time.
 */
export function useTableCells(): UseTableCellsResult {
  // 🪝 Hooks

  // 🏗 Setup
  // A time as the table writes it, in the data's zone, or an open edge's label.
  const formatCellTime = useCallback(
    (date: Date | null, timeZone: string): string => {
      if (date === null) {
        return OPEN_EDGE_LABEL;
      }

      let format = TIME_FORMATS.get(timeZone);

      if (format === undefined) {
        format = new Intl.DateTimeFormat("en-US", {
          dateStyle: "medium",
          timeStyle: "short",
          timeZone,
        });
        TIME_FORMATS.set(timeZone, format);
      }

      return format.format(date);
    },
    [],
  );

  // The tags an event has beneath a path, each once, with their ids and names past it.
  const getTagCellEntries = useCallback(
    (record: CalendarEventRecord, prefix: string): TagCellEntry[] => {
      const entries: TagCellEntry[] = [];
      const seen = new Set<string>();
      const depth = prefix.split(PATH_SEPARATOR).length;

      for (const tag of record.tags) {
        const label = tag.names.slice(depth).join(NAME_SEPARATOR);

        if (
          tag.path.startsWith(`${prefix}${PATH_SEPARATOR}`) &&
          !seen.has(label)
        ) {
          seen.add(label);
          entries.push({ id: tag.id, label });
        }
      }

      return entries;
    },
    [],
  );

  // The names of the tags an event has at or beneath a path, a tag beneath it by its names past the prefix.
  const getTagCellText = useCallback(
    (record: CalendarEventRecord, prefix: string): string => {
      const names = new Set<string>();

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const entry of getTagCellEntries(record, prefix)) {
        names.add(entry.label);
      }

      return [...names].join(", ");
    },
    [getTagCellEntries],
  );

  // Whether a column leads the table and says an event's place in its list, rather than a value of it.
  const isPositionColumn = useCallback(
    (column: TableColumn): boolean =>
      column.kind === "group" || column.kind === "number",
    [],
  );

  // Whether a column shows a time or a length of time, which its cells draw as a pill.
  const isTimeColumn = useCallback(
    (column: TableColumn): boolean =>
      column.kind === "start" ||
      column.kind === "end" ||
      column.kind === "duration",
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    formatCellTime,
    getTagCellEntries,
    getTagCellText,
    isPositionColumn,
    isTimeColumn,
  };
}
