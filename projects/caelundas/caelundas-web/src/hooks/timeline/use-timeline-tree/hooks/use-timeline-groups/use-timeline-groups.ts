import { useEffect, useMemo } from "react";

import { useGroupsState } from "../../../../table-groups/use-groups-state/use-groups-state";
import { useRowColumns } from "../../../use-row-columns/use-row-columns";

import { useCollapsedIds } from "./hooks/use-collapsed-ids/use-collapsed-ids";

import type { TimelineRows } from "../../../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { EventGroupLevel } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseTimelineGroupsResult } from "./use-timeline-groups.types";

// 🧩 Hook

/**
 * Registers the timeline's groups with the shared state the chips act on, and closes the rows it says; the first path starts open.
 */
export function useTimelineGroups(
  rows: TimelineRows,
  grouping: readonly EventGroupLevel[],
): UseTimelineGroupsResult {
  // 🪝 Hooks
  const { firstPath, getCollapsedIds, getToggledIds, groupIds, groupLevels } =
    useCollapsedIds(rows);

  const { createRowLabelRenderer, getLevelIcons } = useRowColumns();
  const { dispatch, state } = useGroupsState();
  // 🏗 Setup
  const collapsed = useMemo(
    () => getCollapsedIds(groupIds, state.expanded),
    [groupIds, state.expanded],
  );
  const fieldsKey = grouping.map((level) => level.field).join("|");
  const renderLabel = useMemo(
    () =>
      createRowLabelRenderer(rows.groups, getLevelIcons(fieldsKey), (id) => {
        dispatch({ id, type: "toggle" });
      }),
    [createRowLabelRenderer, dispatch, fieldsKey, rows.groups],
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    dispatch({ firstPath, groupIds, groupLevels, type: "reset" });
  }, [dispatch, firstPath, groupIds, groupLevels]);

  // 🎁 Result
  return {
    collapsedGroups: collapsed,
    onCollapsedGroupsChange: (ids) => {
      for (const id of getToggledIds(collapsed, ids)) {
        dispatch({ id, type: "toggle" });
      }
    },
    renderResourceLabel: renderLabel,
  };
}
