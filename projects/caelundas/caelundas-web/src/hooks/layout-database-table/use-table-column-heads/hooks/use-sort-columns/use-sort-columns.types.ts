import type {
  HeaderActionContext,
  SortTarget,
} from "../../../../../components/layouts/layout-database-table/components/table-column-heads/table-column-heads.types";
import type { HeaderActions } from "../../../../../components/layouts/layout-database-table/components/table-header-cell/table-header-cell.types";
import type { TableColumn } from "../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { SortDirection } from "../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What sort columns gives.
 */
export interface UseSortColumnsResult {
  /**
   * The sorts without the column's.
   */
  clearColumnSort: (
    sort: readonly QuerySortLevel[],
    column: TableColumn,
  ) => QuerySortLevel[] | undefined;
  /**
   * The column's sort actions, each left out when it cannot apply.
   */
  createSortActions: (
    column: TableColumn,
    context: Readonly<HeaderActionContext>,
  ) => HeaderActions;
  /**
   * The sort a column orders by, if it can sort.
   */
  getColumnSort: (column: TableColumn) => SortTarget | undefined;
  /**
   * Whether a sort orders by the target.
   */
  isSameTarget: (sort: QuerySortLevel, target: SortTarget) => boolean;
  /**
   * The sorts with the column's put first in a direction.
   */
  setColumnSort: (
    sort: readonly QuerySortLevel[],
    column: TableColumn,
    direction: SortDirection,
  ) => QuerySortLevel[];
}
