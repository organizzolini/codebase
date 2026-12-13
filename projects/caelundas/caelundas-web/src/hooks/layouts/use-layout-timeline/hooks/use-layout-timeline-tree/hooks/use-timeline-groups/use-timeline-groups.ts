import { useMemo } from "react";

import { useTableGroups } from "../../../../../../layout-database-table/use-table-groups/use-table-groups";
import { useCollapsedGroups } from "../use-collapsed-groups/use-collapsed-groups";
import { useRowLabels } from "../use-row-labels/use-row-labels";

import type { TimelineRows } from "../../../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { EventGroupLevelInput } from "../../../../../../../graphql/generated/operations";
import type { UseTableOpenResult } from "../../../../../../query/use-group-query/hooks/use-table-open/use-table-open.types";
import type { UseTimelineGroupsResult } from "./use-timeline-groups.types";

// 🧩 Hook

/**
 * Closes the group rows the open state does not hold, and names the rows; the groups are registered with the state where they are read, and nothing starts open, as the link decides.
 */
export function useTimelineGroups(
  rows: TimelineRows,
  grouping: readonly EventGroupLevelInput[],
  open: Pick<UseTableOpenResult, "dispatch" | "state">,
): UseTimelineGroupsResult {
  const { dispatch, state } = open;

  // 🪝 Hooks
  const { getLevelIcons } = useTableGroups();
  const groupIds = useMemo(() => [...rows.groups.keys()], [rows.groups]);
  const { collapsedGroups, onCollapsedGroupsChange, toggle } =
    useCollapsedGroups(groupIds, state.expanded, dispatch);
  const { renderLabel } = useRowLabels(rows.groups, grouping, {
    getLevelIcons,
    onToggle: toggle,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    collapsedGroups,
    onCollapsedGroupsChange,
    renderResourceLabel: renderLabel,
  };
}
