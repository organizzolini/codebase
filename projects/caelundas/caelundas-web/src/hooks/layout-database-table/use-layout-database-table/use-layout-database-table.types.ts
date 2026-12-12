import type { LayoutDatabaseTableProperties } from "../../../components/layouts/layout-database-table/layout-database-table";
import type { TableColumn } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { UseTableRowsResult } from "../../query/use-group-query/hooks/use-table-rows/use-table-rows.types";
import type { RefObject as ReferenceObject, UIEvent } from "react";

// 🏷️ Types

/**
 * The table's data and scroll wiring, from its properties.
 */
export type UseLayoutDatabaseTableOptions =
  Readonly<LayoutDatabaseTableProperties>;

/**
 * What the table draws: columns, rows and colors, plus the scroll refs and handlers.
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
