import type { TableLayoutProperties } from "../../layout-database-table.types";

// 🏷️ Types

/**
 * The table's data, from its properties.
 */
export type UseLayoutDatabaseTableOptions = Readonly<TableLayoutProperties>;

/**
 * What the table's groups are colored with.
 */
export interface UseLayoutDatabaseTableResult {
  /**
   * Group pill colors by group id; absent when colors are off.
   */
  nodeColors: ReadonlyMap<string, string> | undefined;
}
