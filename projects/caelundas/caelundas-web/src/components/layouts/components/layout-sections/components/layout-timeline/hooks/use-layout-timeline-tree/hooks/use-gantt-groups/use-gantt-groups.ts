import { useMemo } from "react";

import { useLevelIcons } from "../../../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-level-icons/use-level-icons";
import { useCollapsedGroups } from "../use-collapsed-groups/use-collapsed-groups";
import { useRowLabels } from "../use-row-labels/use-row-labels";

import type { EventGroupLevelInput } from "../../../../../../../../../../graphql/generated/operations";
import type { UseLayoutOpenResult } from "../../../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.types";
import type { TimelineRows } from "../../../../layout-timeline.types";
import type { UseGanttGroupsResult } from "./use-gantt-groups.types";

// 🧩 Hook

/**
 * Closes the group rows the open state does not hold, and names the rows; nothing starts open, as the link decides.
 */
export function useGanttGroups(
  rows: TimelineRows,
  grouping: readonly EventGroupLevelInput[],
  open: Pick<UseLayoutOpenResult, "dispatch" | "state">,
): UseGanttGroupsResult {
  const { dispatch, state } = open;

  // 🪝 Hooks
  const { getLevelIcons } = useLevelIcons();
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
