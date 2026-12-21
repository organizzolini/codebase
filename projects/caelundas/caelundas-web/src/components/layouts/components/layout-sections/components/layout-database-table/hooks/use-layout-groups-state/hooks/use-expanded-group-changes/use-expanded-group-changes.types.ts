import type {
  LayoutGroupsAction,
  LayoutGroupsState,
  PickedGroup,
} from "../../../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";

// 🏷️ Types

/**
 * What expanded group changes gives.
 */
export interface UseExpandedGroupChangesResult {
  /**
   * What can be done to the groups at some levels.
   */
  getCollapseActions: (
    state: Pick<LayoutGroupsState, "expanded" | "groupIds" | "groupLevels">,
    levels: readonly number[],
  ) => { canCollapse: boolean; canExpand: boolean };
  /**
   * The groups opened by name that are still open.
   */
  keepPickedGroups: (
    state: Pick<LayoutGroupsState, "picked">,
    expanded: ReadonlySet<string>,
    added?: PickedGroup,
  ) => readonly PickedGroup[];
  /**
   * The state after the groups at some levels are all closed or opened.
   */
  setLevelsExpanded: (
    state: LayoutGroupsState,
    action: Extract<
      LayoutGroupsAction,
      { type: "collapse-all" | "expand-all" }
    >,
  ) => LayoutGroupsState;
  /**
   * The open groups with one more opened, or closed again.
   */
  toggleExpanded: (expanded: ReadonlySet<string>, id: string) => Set<string>;
}
