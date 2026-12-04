import type { TableColumn } from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { SortTarget } from "../../../components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.types";
import type { GroupSort } from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * The readings and rewrites of the sorts a table column orders by.
 */
export interface UseColumnSortResult {
  /**
   * The sorts without the column's, or nothing when none are left.
   */
  clearColumnSort: (
    sort: readonly GroupSort[],
    column: TableColumn,
  ) => GroupSort[] | undefined;
  /**
   * The sort a column orders by; none for a column that cannot sort.
   */
  getColumnSort: (column: TableColumn) => SortTarget | undefined;
  /**
   * The direction the column is the primary sort in, or nothing when another sort leads.
   */
  getSortDirection: (
    sort: readonly GroupSort[],
    column: TableColumn,
  ) => "asc" | "desc" | undefined;
  /**
   * The sorts with the column's put first in a direction, replacing its earlier entry.
   */
  setColumnSort: (
    sort: readonly GroupSort[],
    column: TableColumn,
    direction: "asc" | "desc",
  ) => GroupSort[];
  // TODO: Declare what the hook returns.
}
