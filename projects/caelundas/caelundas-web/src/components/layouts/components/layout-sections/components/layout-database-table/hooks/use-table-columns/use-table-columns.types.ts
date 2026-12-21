import type { TableColumn } from "../../layout-database-table.types";

// 🏷️ Types

/**
 * The columns the table shows.
 */
export interface UseTableColumnsResult {
  /**
   * The leading column, then the ones the link names.
   */
  columns: readonly TableColumn[];
}
