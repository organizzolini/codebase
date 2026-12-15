import { use, useEffect, useReducer } from "react";

import {
  INITIAL_LAYOUT_GROUPS,
  LayoutGroupsContext,
} from "../../../../../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";
import { useLayoutGroupsState } from "../../../../../../../layouts/components/layout-database-table/hooks/use-layout-groups-state/use-layout-groups-state";
import { useTableGroups } from "../../../../../../../layouts/components/layout-database-table/hooks/use-table-groups/use-table-groups";

import { useCollapsedGroups } from "./hooks/use-collapsed-groups/use-collapsed-groups";
import { useGroupLists } from "./hooks/use-group-lists/use-group-lists";
import { useRowLabels } from "./hooks/use-row-labels/use-row-labels";

import type { EventGroupLevelInput } from "../../../../../../../../graphql/generated/operations";
import type { TimelineRows } from "../../../../../../layout-timeline.types";
import type { UseTimelineGroupsResult } from "./use-timeline-groups.types";

// 🧩 Hook

/**
 * Registers the timeline's groups with the shared state the pills act on, and closes the rows it says; the first path starts open.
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
    dispatch({ firstPath, groupIds, groupLevels, type: "reset" });
  }, [dispatch, firstPath, groupIds, groupLevels]);

  // 🎁 Result
  return {
    collapsedGroups,
    onCollapsedGroupsChange,
    renderResourceLabel: renderLabel,
  };
}
