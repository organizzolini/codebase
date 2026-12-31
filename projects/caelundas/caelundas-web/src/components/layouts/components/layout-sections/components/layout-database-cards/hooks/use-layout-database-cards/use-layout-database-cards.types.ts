import type {
  TableLayoutProperties,
  TableRowModel,
} from "../../../layout-database-table/layout-database-table.types";

// 🏷️ Types

/**
 * A row, and the rows nested in it.
 */
export interface DatabaseListNode {
  /** What an open group holds; empty for any other row. */
  children: DatabaseListNode[];
  row: TableRowModel;
}

/**
 * The days the list steps by, and its group colors.
 */
export type UseLayoutDatabaseCardsOptions = Readonly<
  Pick<
    TableLayoutProperties,
    | "anchor"
    | "groupColors"
    | "lastDay"
    | "onNavigationChange"
    | "onRangeChange"
    | "timeZone"
  >
>;

/**
 * The list's nested rows, and what tints its groups.
 */
export interface UseLayoutDatabaseCardsResult {
  /** Group colors by group id; absent when colors are off. */
  nodeColors: ReadonlyMap<string, string> | undefined;
  nodes: readonly DatabaseListNode[];
}
