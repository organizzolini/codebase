import type {
  HeaderActionContext,
  SortTarget,
} from "../../../components/layouts/table/components/table-column-heads/table-column-heads.types";
import type { HeaderActions } from "../../../components/layouts/table/components/table-header-cell/table-header-cell.types";
import type { TableColumn } from "../../../components/layouts/table/table.types";
import type { GroupSort } from "../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * What the hook gives: a table's column sorts and header actions.
 */
export interface UseTableColumnHeadsResult {
  /**
   * The sorts without the column's.
   */
  clearColumnSort: (
    sort: readonly GroupSort[],
    column: TableColumn,
  ) => GroupSort[] | undefined;
  /**
   * What a header's menu does: sort, move, and deselect the column.
   */
  createHeaderActions: (
    column: TableColumn,
    context: Readonly<HeaderActionContext>,
  ) => HeaderActions;
  /**
   * The sort a column orders by, if it can sort.
   */
  getColumnSort: (column: TableColumn) => SortTarget | undefined;
  /**
   * The direction the column is the primary sort in.
   */
  getSortDirection: (
    sort: readonly GroupSort[],
    column: TableColumn,
  ) => "asc" | "desc" | undefined;
  /**
   * The sorts with the column's put first in a direction.
   */
  setColumnSort: (
    sort: readonly GroupSort[],
    column: TableColumn,
    direction: "asc" | "desc",
  ) => GroupSort[];
}
