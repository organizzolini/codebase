import { useCallback } from "react";

import {
  BASE_COLUMNS,
  COLUMN_WIDTH_REM,
  DEFAULT_COLUMN_IDS,
  FLAT_LIST_ID,
} from "../../../../../components/layouts/layout-database-table/layout-database-table.constants";
import { DEFAULT_PAGE_SIZE } from "../../../../../components/querying/query-bar/components/page-strip/page-strip.constants";

import type { TableColumn } from "../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { UseTableColumnsResult } from "./use-table-columns.types";

// 🧩 Hook

/**
 * Resolves the table's columns from a link's ids, and sizes them, the table and each list's page.
 */
export function useTableColumns(): UseTableColumnsResult {
  // 🪝 Hooks

  // 🏗 Setup
  // The column an id names: a base column, a tag root, or a tag with tags beneath it.
  const findColumn = useCallback(
    (
      id: string,
      fields: readonly EventGroupField[],
    ): TableColumn | undefined => {
      // Loops rather than searching callbacks keep the call stacks shallow.
      for (const column of BASE_COLUMNS) {
        if (column.id === id) {
          return column;
        }
      }

      for (const field of fields) {
        if (field.id === id) {
          return { id, kind: "tag", label: field.label, prefix: field.label };
        }

        for (const node of field.nodes) {
          if (node.id === id) {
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
      }

      return undefined;
    },
    [],
  );

  // A column's width as a CSS length.
  const getColumnWidth = useCallback(
    (column: TableColumn): string =>
      `${String(COLUMN_WIDTH_REM[column.kind])}rem`,
    [],
  );

  // How many events a list shows: all of the table's own page, a group's loaded pages.
  const getListLimit = useCallback(
    (
      listId: string,
      count: number,
      limits: ReadonlyMap<string, number>,
    ): number =>
      listId === FLAT_LIST_ID
        ? count
        : Math.max(DEFAULT_PAGE_SIZE, limits.get(listId) ?? 0),
    [],
  );

  // The width of the table, the whole of its room or the columns' widths together if more.
  const getTableWidth = useCallback(
    (columns: readonly TableColumn[]): string => {
      let total = 0;

      for (const column of columns) {
        total += COLUMN_WIDTH_REM[column.kind];
      }

      return `max(100%, ${String(total)}rem)`;
    },
    [],
  );

  // The columns a link's ids name, in order; unknown ids are left out and none means the defaults.
  const resolveColumns = useCallback(
    (
      ids: readonly string[] | undefined,
      fields: readonly EventGroupField[],
    ): TableColumn[] => {
      const columns: TableColumn[] = [];
      const seen = new Set<string>();

      for (const id of ids === undefined || ids.length === 0
        ? DEFAULT_COLUMN_IDS
        : ids) {
        const column = findColumn(id, fields);

        if (column !== undefined && !seen.has(id)) {
          seen.add(id);
          columns.push(column);
        }
      }

      return columns;
    },
    [findColumn],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    findColumn,
    getColumnWidth,
    getListLimit,
    getTableWidth,
    resolveColumns,
  };
}
