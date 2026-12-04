import { useMemo } from "react";

import { useTableCells } from "../../table/use-table-cells/use-table-cells";
import { useTableColumns } from "../../table/use-table-columns/use-table-columns";

import type {
  TableColumn,
  TableRowModel,
} from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupNode } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseGroupCountsResult } from "./use-group-counts.types";

// 🧩 Hook

/**
 * Counts what the table's groups hold: distinct values per column, per group and per list.
 */
export function useGroupCounts(): UseGroupCountsResult {
  // 🪝 Hooks
  const { formatCellTime, getTagCellEntries } = useTableCells();
  const { isPositionColumn } = useTableColumns();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Adds what one event shows in a column to a set: its start or end time, or the tags beneath a tag column's path.
     */
    const addCellValues = (
      values: Set<string>,
      record: CalendarEventRecord,
      cell: Readonly<{ column: TableColumn; timeZone: string }>,
    ): void => {
      const { column, timeZone } = cell;

      if (column.kind === "tag") {
        for (const entry of getTagCellEntries(record, column.prefix ?? "")) {
          values.add(entry.label);
        }

        return;
      }

      values.add(
        column.kind === "duration"
          ? String(record.durationMinutes)
          : formatCellTime(
              column.kind === "start" ? record.start : record.end,
              timeZone,
            ),
      );
    };
    /**
     * How many distinct values a column has among a group's events: its own count for the name column, none for the group column.
     */
    const countGroupValues = (
      node: EventGroupNode,
      column: TableColumn,
      timeZone: string,
    ): number => {
      if (isPositionColumn(column)) {
        return 0;
      }

      if (column.kind === "name") {
        return node.count;
      }

      const values = new Set<string>();

      // Loops rather than mapping callbacks keep the call stacks shallow.
      for (const record of node.events) {
        addCellValues(values, record, { column, timeZone });
      }

      values.delete("");

      return values.size;
    };
    /**
     * How many distinct values a group's row says for each column, in the columns' order.
     */
    const getGroupCounts = (
      node: EventGroupNode,
      columns: readonly TableColumn[],
      timeZone: string,
    ): number[] => {
      const counts: number[] = [];

      for (const column of columns) {
        counts.push(countGroupValues(node, column, timeZone));
      }

      return counts;
    };
    /**
     * The most events in one list, the events in all lists, and the rows shown; a list is a leaf group's events.
     */
    const toListStats = (
      groups: readonly EventGroupNode[],
      events: readonly CalendarEventRecord[],
      rows: readonly TableRowModel[],
    ): { longest: number; shown: number; total: number } => {
      let longest = groups.length === 0 ? events.length : 0;
      let total = groups.length === 0 ? events.length : 0;
      let shown = 0;
      const pending = [...groups];

      for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
        if (node.children.length === 0) {
          longest = Math.max(longest, node.events.length);
          total += node.events.length;
        }

        pending.push(...node.children);
      }

      for (const row of rows) {
        if (row.kind === "event") {
          shown += 1;
        }
      }

      return { longest, shown, total };
    };

    return { countGroupValues, getGroupCounts, toListStats };
  }, [formatCellTime, getTagCellEntries, isPositionColumn]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
