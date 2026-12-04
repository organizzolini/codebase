import type {
  TableGroupsAction,
  TableGroupsState,
} from "../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.types";
import type { Dispatch } from "react";

// 🏷️ Types

/**
 * The state of the groups a table or timeline shows.
 */
export interface UseGroupsStateResult {
  /**
   * Sends a change to the state in use: the shared one, or the caller's own.
   */
  dispatch: Dispatch<TableGroupsAction>;
  /**
   * The groups' state: the shared one when a provider holds it, else the caller's own.
   */
  state: TableGroupsState;
  // TODO: Declare what the hook returns.
}
