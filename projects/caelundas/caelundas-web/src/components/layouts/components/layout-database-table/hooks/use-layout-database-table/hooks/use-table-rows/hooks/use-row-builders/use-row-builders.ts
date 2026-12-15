import { useCalendarDays } from "../../../../../../../../hooks/use-calendar-days/use-calendar-days";
import { useEventGroups } from "../../../../../../../../hooks/use-event-groups/use-event-groups";
import { useLayoutGroupsState } from "../../../../../use-layout-groups-state/use-layout-groups-state";
import { useTableGroups } from "../../../../../use-table-groups/use-table-groups";
import { useTable } from "../../../../../use-table/use-table";

import type { UseRowBuildersResult } from "./use-row-builders.types";

// 🧩 Hook

/**
 * Gathers the helpers that build table rows from query groups: group ids, levels, icons, ranges, ordering and reset key.
 */
export function useRowBuilders(): UseRowBuildersResult {
  // 🪝 Hooks
  const { getRangeDates } = useCalendarDays();
  const { reduceLayoutGroups } = useLayoutGroupsState();
  const {
    getLevelIcons,
    keepListedGroups,
    listFirstPath,
    listGroupIds,
    listGroupLevels,
    toResetKey,
  } = useTableGroups();
  const { toTableRows } = useTable();
  const { buildEventGroups, orderEventGroups } = useEventGroups();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    buildEventGroups,
    getLevelIcons,
    getRangeDates,
    keepListedGroups,
    listFirstPath,
    listGroupIds,
    listGroupLevels,
    orderEventGroups,
    reduceLayoutGroups,
    toResetKey,
    toTableRows,
  };
}
