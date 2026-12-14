import { useMemo } from "react";

import { useLevelIcons } from "../../../../../../query-data/use-level-icons/use-level-icons";
import { useCollapsedGroups } from "../use-collapsed-groups/use-collapsed-groups";
import { useRowLabels } from "../use-row-labels/use-row-labels";

import type { TimelineRows } from "../../../../../../../components/layouts/layout-timeline/layout-timeline.types";
import type { EventGroupLevelInput } from "../../../../../../../graphql/generated/operations";
import type { UseLayoutOpenResult } from "../../../../../use-layout-group-expansion/hooks/use-layout-open/use-layout-open.types";
import type { UseTimelineGroupsResult } from "./use-timeline-groups.types";

// 🧩 Hook

/**
 * Closes the group rows the open state does not hold, and names the rows; nothing starts open, as the link decides.
 */
export function useTimelineGroups(
  rows: TimelineRows,
  grouping: readonly EventGroupLevelInput[],
  open: Pick<UseLayoutOpenResult, "dispatch" | "state">,
): UseTimelineGroupsResult {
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
