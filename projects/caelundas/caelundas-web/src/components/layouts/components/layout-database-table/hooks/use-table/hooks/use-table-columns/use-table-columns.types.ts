import type { EventGroupField } from "../../../../../../../query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { TableColumn } from "../../../../layout-database-table.types";

// 🏷️ Types

/**
 * What table columns give.
 */
export interface UseTableColumnsResult {
  /**
   * The column an id names, if any.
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
   * The columns a link's ids name, or the defaults.
   */
  resolveColumns: (
    ids: readonly string[] | undefined,
    fields: readonly EventGroupField[],
  ) => TableColumn[];
}
