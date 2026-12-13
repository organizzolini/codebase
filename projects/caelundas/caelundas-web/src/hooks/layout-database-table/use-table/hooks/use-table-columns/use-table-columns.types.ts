import type { TableColumn } from "../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * What table columns give.
 */
export interface UseTableColumnsResult {
  /**
   * The column an id names; none.
   */
  findColumn: (
    id: string,
    fields: readonly EventGroupField[],
  ) => TableColumn | undefined;
  /**
   * A column's width as a CSS length.
   */
  getColumnWidth: (column: TableColumn) => string;
  /**
   * How many events a list shows.
   */
  getListLimit: (
    listId: string,
    count: number,
    limits: ReadonlyMap<string, number>,
  ) => number;
  /**
   * The width of the table, the whole of its room.
   */
  getTableWidth: (columns: readonly TableColumn[]) => string;
  /**
   * The columns a link's ids name, in order; unknown ids.
   */
  resolveColumns: (
    ids: readonly string[] | undefined,
    fields: readonly EventGroupField[],
  ) => TableColumn[];
}
