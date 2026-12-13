import type { LayoutDatabaseTableProperties } from "../../../components/layouts/layout-database-table/layout-database-table";
import type { TableColumn } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type {
  UseTableRowsData,
  UseTableRowsResult,
} from "../../query/use-group-query/hooks/use-table-rows/use-table-rows.types";
import type { RefObject as ReferenceObject, UIEvent } from "react";

// 🏷️ Types

/**
 * What the table is given beside its properties: its columns, the levels of groups read for it, and its open groups.
 */
export interface UseLayoutDatabaseTableData extends UseTableRowsData {
  /**
   * The first column, then the ones picked.
   */
  columns: readonly TableColumn[];
}

/**
 * The table's data and scroll wiring, from its properties.
 */
export type UseLayoutDatabaseTableOptions =
  Readonly<LayoutDatabaseTableProperties>;

/**
 * The table's columns, rows, colors, scroll refs and handlers.
 */
export interface UseLayoutDatabaseTableResult extends UseTableRowsResult {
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
