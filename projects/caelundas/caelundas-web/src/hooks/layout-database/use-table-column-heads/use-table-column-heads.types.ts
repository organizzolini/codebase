import type {
  HeaderActionContext,
  SortTarget,
} from "../../../components/layouts/layout-database-table/components/table-column-heads/table-column-heads.types";
import type { HeaderActions } from "../../../components/layouts/layout-database-table/components/table-header-cell/table-header-cell.types";
import type { TableColumn } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { SortDirection } from "../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What the hook gives: a table's column sorts and header actions.
 */
export interface UseTableColumnHeadsResult {
  /**
   * The sorts without the column's.
   */
  clearColumnSort: (
    sort: readonly QuerySortLevel[],
    column: TableColumn,
  ) => QuerySortLevel[] | undefined;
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
    sort: readonly QuerySortLevel[],
    column: TableColumn,
  ) => SortDirection | undefined;
  /**
   * The sorts with the column's put first in a direction.
   */
  setColumnSort: (
    sort: readonly QuerySortLevel[],
    column: TableColumn,
    direction: SortDirection,
  ) => QuerySortLevel[];
}
