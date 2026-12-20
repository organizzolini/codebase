import type {
  LayoutGroupsAction,
  LayoutGroupsState,
} from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";

// 🏷️ Types

/**
 * What the layouts' groups state gives.
 */
export interface UseLayoutGroupsStateResult {
  /**
   * Whether two lists hold the same ids in the same order.
   */
  areSameIds: (left: readonly string[], right: readonly string[]) => boolean;
  /**
   * What can be done to the groups at some levels: close.
   */
  getCollapseActions: (
    state: Pick<LayoutGroupsState, "expanded" | "groupIds" | "groupLevels">,
    levels: readonly number[],
  ) => { canCollapse: boolean; canExpand: boolean };
  /**
   * The shared state after a change, the same state when nothing.
   */
  reduceLayoutGroups: (
    state: LayoutGroupsState,
    action: LayoutGroupsAction,
  ) => LayoutGroupsState;
  /**
   * The open groups with one more opened, or closed again.
   */
  toggleExpanded: (expanded: ReadonlySet<string>, id: string) => Set<string>;
}
