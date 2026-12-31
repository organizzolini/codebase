import type {
  SortingFacetInput,
  SortOrder,
} from "../../../../../../../../../../graphql/generated/operations";
import type { TableColumn } from "../../../../layout-database-table.types";
import type { HeaderActions } from "../../components/table-header-cell/table-header-cell.types";
import type {
  HeaderActionContext,
  SortTarget,
} from "../../table-column-head.types";

// 🏷️ Types

/**
 * What the hook gives: a table's column sorts and header actions.
 */
export interface UseTableColumnHeadsResult {
  /**
   * The sorts without the column's.
   */
  clearColumnSort: (
    sort: readonly SortingFacetInput[],
    column: TableColumn,
  ) => SortingFacetInput[] | undefined;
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
    sort: readonly SortingFacetInput[],
    column: TableColumn,
  ) => SortOrder | undefined;
  /**
   * The sorts with the column's put first in a direction.
   */
  setColumnSort: (
    sort: readonly SortingFacetInput[],
    column: TableColumn,
    direction: SortOrder,
  ) => SortingFacetInput[];
}
