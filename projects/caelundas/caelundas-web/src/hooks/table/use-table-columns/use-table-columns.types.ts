import type { TableColumn } from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { EventGroupField } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Reads the table's columns: their widths, kinds and which are shown.
 */
export interface UseTableColumnsResult {
  /**
   * A column's width as a CSS length.
   */
  getColumnWidth: (column: TableColumn) => string;
  /**
   * The width of the table, the whole of its room or the columns' widths together if more.
   */
  getTableWidth: (columns: readonly TableColumn[]) => string;
  /**
   * Whether a column leads the table and says an event's place in its list, rather than a value of it.
   */
  isPositionColumn: (column: TableColumn) => boolean;
  /**
   * Whether a column shows a time or a length of time, which its cells draw as a pill.
   */
  isTimeColumn: (column: TableColumn) => boolean;
  /**
   * The columns a link's ids name, in order; unknown ids are left out and none means the defaults.
   */
  resolveColumns: (
    ids: readonly string[] | undefined,
    fields: readonly EventGroupField[],
  ) => TableColumn[];
  // TODO: Declare what the hook returns.
}
