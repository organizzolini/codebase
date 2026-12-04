import { useMemo } from "react";

import { COMPACT_SPAN } from "../../../components/calendar-display/calendar-metrics/components/calendar-metrics-span/calendar-metrics-span.constants";
import { formatDurationSpan } from "../../../components/calendar-display/calendar-metrics/components/calendar-metrics-span/calendar-metrics-span.utilities";
import { TIME_FORMATS } from "../../../components/calendar-display/calendar-table/calendar-table.constants";

import type {
  TableColumn,
  TagCellEntry,
} from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseTableCellsResult } from "./use-table-cells.types";

// 🧩 Hook

/**
 * Writes the text of the table's cells: times, durations and tag entries.
 */
export function useTableCells(): UseTableCellsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The names of the tags an event has at or beneath a path, a tag beneath it by its path past the prefix.
     */
    const getTagCellText = (
      record: CalendarEventRecord,
      prefix: string,
    ): string => {
      const names = new Set<string>();

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const entry of getTagCellEntries(record, prefix)) {
        names.add(entry.label);
      }

      return [...names].join(", ");
    };
    /**
     * A time as the table writes it, in the data's zone.
     */
    const formatCellTime = (date: Date, timeZone: string): string => {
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
    };
    /**
     * How long an event lasts as its largest units, or "Instant" when it lasts no time.
     */
    const formatEventDuration = (record: CalendarEventRecord): string => {
      return record.durationMinutes === 0
        ? "Instant"
        : formatDurationSpan(record.durationMinutes, COMPACT_SPAN);
    };
    /**
     * What a column's cell shows for an event: its name, a time, or the tags it has beneath the column's tag.
     */
    const getCellText = (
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
    };
    /**
     * The tags an event has beneath a path, each once, with their ids and paths past it.
     */
    const getTagCellEntries = (
      record: CalendarEventRecord,
      prefix: string,
    ): TagCellEntry[] => {
      const entries: TagCellEntry[] = [];
      const seen = new Set<string>();

      for (const tag of record.tags) {
        const label = tag.path.slice(prefix.length + 3);

        if (tag.path.startsWith(`${prefix} / `) && !seen.has(label)) {
          seen.add(label);
          entries.push({ id: tag.id, label });
        }
      }

      return entries;
    };

    return {
      formatCellTime,
      formatEventDuration,
      getCellText,
      getTagCellEntries,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
