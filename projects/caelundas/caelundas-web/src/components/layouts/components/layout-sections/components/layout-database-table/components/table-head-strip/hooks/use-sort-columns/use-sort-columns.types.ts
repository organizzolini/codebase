import type {
  SortLevelInput,
  SortOrder,
} from "../../../../../../../../../../graphql/generated/operations";
import type { TableColumn } from "../../../../layout-database-table.types";
import type { HeaderActions } from "../../components/table-header-cell/table-header-cell.types";
import type {
  HeaderActionContext,
  SortTarget,
} from "../../table-head-strip.types";

// 🏷️ Types

/**
 * What sort columns gives.
 */
export interface UseSortColumnsResult {
  /**
   * The sorts without the column's.
   */
  clearColumnSort: (
    sort: readonly SortLevelInput[],
    column: TableColumn,
  ) => SortLevelInput[] | undefined;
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
  isSameTarget: (sort: SortLevelInput, target: SortTarget) => boolean;
  /**
   * The sorts with the column's put first in a direction.
   */
  setColumnSort: (
    sort: readonly SortLevelInput[],
    column: TableColumn,
    direction: SortOrder,
  ) => SortLevelInput[];
}
