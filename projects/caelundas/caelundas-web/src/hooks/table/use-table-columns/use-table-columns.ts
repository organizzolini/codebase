import { useMemo } from "react";

import {
  BASE_COLUMNS,
  COLUMN_WIDTH_REM,
  DEFAULT_COLUMN_IDS,
} from "../../../components/calendar-display/calendar-table/calendar-table.constants";

import type { TableColumn } from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { EventGroupField } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseTableColumnsResult } from "./use-table-columns.types";

// 🧩 Hook

/**
 * Reads the table's columns: their widths, kinds and which are shown.
 */
export function useTableColumns(): UseTableColumnsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The column an id names: a base column, a tag root, or a tag with tags beneath it.
     */
    const findColumn = (
      id: string,
      fields: readonly EventGroupField[],
    ): TableColumn | undefined => {
      const base = BASE_COLUMNS.find((column) => column.id === id);

      if (base !== undefined) {
        return base;
      }

      for (const field of fields) {
        if (field.id === id) {
          return { id, kind: "tag", label: field.label, prefix: field.label };
        }

        const node = field.nodes.find((candidate) => candidate.id === id);

        if (node !== undefined) {
          // A node's path starts beneath its root, an event tag's path at it.
          return {
            id,
            kind: "tag",
            label: [field.label, ...node.path.split(" / ")].join(" › "),
            name: node.name,
            prefix: `${field.label} / ${node.path}`,
          };
        }
      }

      return undefined;
    };
    /**
     * A column's width as a CSS length.
     */
    const getColumnWidth = (column: TableColumn): string => {
      return `${String(COLUMN_WIDTH_REM[column.kind])}rem`;
    };
    /**
     * The width of the table, the whole of its room or the columns' widths together if more.
     */
    const getTableWidth = (columns: readonly TableColumn[]): string => {
      const total = columns.reduce(
        (sum, column) => sum + COLUMN_WIDTH_REM[column.kind],
        0,
      );

      return `max(100%, ${String(total)}rem)`;
    };
    /**
     * Whether a column leads the table and says an event's place in its list, rather than a value of it.
     */
    const isPositionColumn = (column: TableColumn): boolean => {
      return column.kind === "group" || column.kind === "number";
    };
    /**
     * Whether a column shows a time or a length of time, which its cells draw as a pill.
     */
    const isTimeColumn = (column: TableColumn): boolean => {
      return (
        column.kind === "start" ||
        column.kind === "end" ||
        column.kind === "duration"
      );
    };
    /**
     * The columns a link's ids name, in order; unknown ids are left out and none means the defaults.
     */
    const resolveColumns = (
      ids: readonly string[] | undefined,
      fields: readonly EventGroupField[],
    ): TableColumn[] => {
      const columns: TableColumn[] = [];

      for (const id of ids === undefined || ids.length === 0
        ? DEFAULT_COLUMN_IDS
        : ids) {
        const column = findColumn(id, fields);

        if (column !== undefined && !columns.some((one) => one.id === id)) {
          columns.push(column);
        }
      }

      return columns;
    };

    return {
      getColumnWidth,
      getTableWidth,
      isPositionColumn,
      isTimeColumn,
      resolveColumns,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
