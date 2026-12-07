import type { UrlSort } from "../../../components/calendar/events-calendar/calendar-search.schemas";
import type {
  HeaderActionContext,
  SortTarget,
} from "../../../components/layouts/table/components/table-column-heads/table-column-heads.types";
import type { HeaderActions } from "../../../components/layouts/table/components/table-header-cell/table-header-cell.types";
import type { TableColumn } from "../../../components/layouts/table/table.types";
import type { EventSortLevelInput } from "../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What the hook gives: a table's column sorts and header actions.
 */
export interface UseTableColumnHeadsResult {
  /**
   * The sorts without the column's.
   */
  clearColumnSort: (
    sort: readonly EventSortLevelInput[],
    column: TableColumn,
  ) => EventSortLevelInput[] | undefined;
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
    sort: readonly EventSortLevelInput[],
    column: TableColumn,
  ) => undefined | UrlSort["direction"];
  /**
   * The sorts with the column's put first in a direction.
   */
  setColumnSort: (
    sort: readonly EventSortLevelInput[],
    column: TableColumn,
    direction: UrlSort["direction"],
  ) => EventSortLevelInput[];
}
