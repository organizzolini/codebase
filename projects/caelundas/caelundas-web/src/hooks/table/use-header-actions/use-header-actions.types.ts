import type { TableColumn } from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { HeaderActionContext } from "../../../components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.types";
import type { HeaderActions } from "../../../components/calendar-display/calendar-table/components/table-header-cell/table-header-cell.types";

// 🏷️ Types

/**
 * Builds the actions a table header's menu offers.
 */
export interface UseHeaderActionsResult {
  /**
   * What a header's menu does: sort, move, and deselect the column, each left out when it cannot apply.
   */
  createHeaderActions: (
    column: TableColumn,
    context: Readonly<HeaderActionContext>,
  ) => HeaderActions;
  // TODO: Declare what the hook returns.
}
