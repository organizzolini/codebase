import type {
  TableColumn,
  TableLayoutProperties,
} from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { UseTableRowsResult } from "../../query/use-group-query/hooks/use-table-rows/use-table-rows.types";
import type { RefObject as ReferenceObject, UIEvent } from "react";

// 🏷️ Types

/**
 * What the table is given: its columns, and its rows.
 */
export interface UseLayoutDatabaseTableData {
  /**
   * The first column, then the ones picked.
   */
  columns: readonly TableColumn[];
  tableRows: UseTableRowsResult;
}

/**
 * The table's data and scroll wiring, from its properties.
 */
export type UseLayoutDatabaseTableOptions = Readonly<TableLayoutProperties>;

/**
 * The table's columns, colors, scroll refs and handlers.
 */
export interface UseLayoutDatabaseTableResult {
  /**
   * The scroller of the body, whose horizontal position the head follows.
   */
  bodyReference: ReferenceObject<HTMLDivElement | null>;
  /**
   * The first column, then the ones picked.
   */
  columns: readonly TableColumn[];
  /**
   * The strip of column heads, kept in step with the body.
   */
  headReference: ReferenceObject<HTMLDivElement | null>;
  /**
   * Group pill colors by group id; absent when colors are off.
   */
  nodeColors: ReadonlyMap<string, string> | undefined;
  /**
   * Moves the head with the body and clips rows under the sticky groups.
   */
  syncScroll: (event: UIEvent<HTMLDivElement>) => void;
  /**
   * The width the table's columns call for.
   */
  tableStyle: { width: string };
}
