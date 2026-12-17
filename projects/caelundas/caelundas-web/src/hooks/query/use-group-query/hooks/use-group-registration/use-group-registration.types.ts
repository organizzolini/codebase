import type { LayoutGroupsAction } from "../../../../layouts/use-layout-group-expansion/use-layout-group-expansion.types";
import type {
  GroupLevelsQuery,
  RegisteredGroup,
} from "../../../../query-data/use-group-levels/use-group-levels.types";

// 🏷️ Types

/**
 * The groups loaded, their read, and where to tell the state.
 */
export interface UseGroupRegistrationProperties {
  /** Sends an action to the state of the open groups. */
  dispatch: (action: LayoutGroupsAction) => void;
  /** The groups loaded at the top, with the levels read beneath them. */
  groups: readonly RegisteredGroup[];
  /** What the groups were read by: a different read starts over; none without a tree. */
  query?: GroupLevelsQuery | undefined;
}
