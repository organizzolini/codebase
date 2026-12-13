import { use, useEffect, useReducer } from "react";

import { useTableGroups } from "../../../../../../layout-database-table/use-table-groups/use-table-groups";
import {
  INITIAL_LAYOUT_GROUPS,
  LayoutGroupsContext,
} from "../../../../../use-layout-group-expansion/use-layout-group-expansion.constants";
import { useLayoutGroupsState } from "../../../../../use-layout-groups-state/use-layout-groups-state";
import { useCollapsedGroups } from "../use-collapsed-groups/use-collapsed-groups";
import { useGroupLists } from "../use-group-lists/use-group-lists";
import { useRowLabels } from "../use-row-labels/use-row-labels";

import type { TimelineRows } from "../../../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { EventGroupLevelInput } from "../../../../../../../graphql/generated/operations";
import type { UseTimelineGroupsResult } from "./use-timeline-groups.types";

// 🧩 Hook

/**
 * Registers the timeline's groups with the shared state the pills act on, and closes the rows it says; nothing starts open, as the link decides.
 */
export function useTimelineGroups(
  rows: TimelineRows,
  grouping: readonly EventGroupLevelInput[],
): UseTimelineGroupsResult {
  // 🪝 Hooks
  const { reduceLayoutGroups } = useLayoutGroupsState();
  const { getLevelIcons } = useTableGroups();
  const shared = use(LayoutGroupsContext);
  const [own, dispatchOwn] = useReducer(
    reduceLayoutGroups,
    INITIAL_LAYOUT_GROUPS,
  );
  const { firstPath, groupIds, groupLevels } = useGroupLists(rows);

  // 🏗 Setup
  const { dispatch, state } = shared.provided
    ? shared
    : { dispatch: dispatchOwn, state: own };
  const { collapsedGroups, onCollapsedGroupsChange, toggle } =
    useCollapsedGroups(groupIds, state.expanded, dispatch);
  const { renderLabel } = useRowLabels(rows.groups, grouping, {
    getLevelIcons,
    onToggle: toggle,
  });

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    dispatch({ firstPath, groupIds, groupLevels, type: "register" });
  }, [dispatch, firstPath, groupIds, groupLevels]);

  // 🎁 Result
  return {
    collapsedGroups,
    onCollapsedGroupsChange,
    renderResourceLabel: renderLabel,
  };
}
