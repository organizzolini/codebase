import type {
  LayoutGroupsAction,
  LayoutGroupsState,
} from "../../../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type { UseExpandedGroupChangesResult } from "../use-expanded-group-changes/use-expanded-group-changes.types";

// 🏷️ Types

/**
 * What group opening takes: keeping picked groups, toggling an id.
 */
export type UseGroupOpeningOptions = Pick<
  UseExpandedGroupChangesResult,
  "keepPickedGroups" | "toggleExpanded"
>;

/**
 * What group opening gives.
 */
export interface UseGroupOpeningResult {
  /**
   * The state after some groups open.
   */
  openGroups: (
    state: LayoutGroupsState,
    action: Extract<LayoutGroupsAction, { type: "open" }>,
  ) => LayoutGroupsState;
  /**
   * The state after whole places open or close.
   */
  placeGroups: (
    state: LayoutGroupsState,
    action: Extract<LayoutGroupsAction, { type: "place" }>,
  ) => LayoutGroupsState;
  /**
   * The state with only the open ids a loaded level still holds.
   */
  pruneGroups: (
    state: LayoutGroupsState,
    action: Extract<LayoutGroupsAction, { type: "prune" }>,
  ) => LayoutGroupsState;
  /**
   * The state after a group opens, or closes again.
   */
  toggleGroup: (
    state: LayoutGroupsState,
    action: Extract<LayoutGroupsAction, { type: "toggle" }>,
  ) => LayoutGroupsState;
}
