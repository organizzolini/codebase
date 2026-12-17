import type { GroupLevelsQuery } from "../../../../../use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { RegisteredGroup } from "../../../../../use-group-levels/use-group-levels.types";
import type { LayoutGroupsAction } from "../../../../use-layout-group-expansion.types";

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

/**
 * What useGroupRegistration returns.
 */
export interface UseGroupRegistrationResult {
  /** Always absent: the hook only acts, so it has nothing to read. */
  nothing?: never;
  // TODO: Declare what the hook returns.
}
