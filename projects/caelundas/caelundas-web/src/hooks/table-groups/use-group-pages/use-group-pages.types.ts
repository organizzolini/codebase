import type {
  TableGroupsAction,
  TableGroupsState,
} from "../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.types";

// 🏷️ Types

/**
 * Reduces how many rows each list of the table shows, and what is stored of them.
 */
export interface UseGroupPagesResult {
  /**
   * The state after a change to the page size, the pages loaded, a list's own loading, or the lists' sizes.
   */
  reducePageActions: (
    state: TableGroupsState,
    action: Extract<
      TableGroupsAction,
      { type: "more" | "set-limit" | "set-pages" | "set-stats" }
    >,
  ) => TableGroupsState;
  // TODO: Declare what the hook returns.
}
