import type {
  LayoutGroupsAction,
  LayoutGroupsState,
} from "../../../../layouts/use-layout-group-expansion/use-layout-group-expansion.types";

// 🏷️ Types

/**
 * What the table's open groups give.
 */
export interface UseTableOpenResult {
  /** Sends an action to the state of the open groups. */
  dispatch: (action: LayoutGroupsAction) => void;
  /** Opens the groups a read brought in, by their ids. */
  open: (ids: readonly string[]) => void;
  /** Drops the open ids but those given, once a loaded level lacks the rest. */
  prune: (ids: string[]) => void;
  /** The open groups and the pages loaded of each. */
  state: LayoutGroupsState;
}
