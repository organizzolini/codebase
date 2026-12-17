import { useCallback } from "react";

import { COLUMN_WIDTH_REM } from "../../../../../components/layouts/layout-database-table/layout-database-table.constants";

import { findColumn, resolveColumns } from "./use-table-columns.utilities";

import type { TableColumn } from "../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { UseTableColumnsResult } from "./use-table-columns.types";

// 🧩 Hook

/**
 * Resolves the table's columns from a link's ids, and sizes them and the table.
 */
export function useTableColumns(): UseTableColumnsResult {
  // 🪝 Hooks

  // 🏗 Setup
  // A column's width as a CSS length.
  const getColumnWidth = useCallback(
    (column: TableColumn): string =>
      `${String(COLUMN_WIDTH_REM[column.kind])}rem`,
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

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    findColumn,
    getColumnWidth,
    getTableWidth,
    resolveColumns,
  };
}
