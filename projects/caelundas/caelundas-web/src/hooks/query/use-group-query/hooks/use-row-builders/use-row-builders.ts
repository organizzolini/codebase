import { useEventGroupTree } from "../../../../group-strip/use-event-group-tree/use-event-group-tree";
import { useTableGroups } from "../../../../layout-database-table/use-table-groups/use-table-groups";
import { useTable } from "../../../../layout-database-table/use-table/use-table";
import { useLayoutGroupsState } from "../../../../layouts/use-layout-groups-state/use-layout-groups-state";
import { useCalendarDays } from "../../../../query-data/use-calendar-days/use-calendar-days";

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
  const { buildEventGroups, orderEventGroups } = useEventGroupTree();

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
