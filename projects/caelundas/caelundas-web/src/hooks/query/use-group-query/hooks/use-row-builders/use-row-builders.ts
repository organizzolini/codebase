import { useEventGroupTree } from "../../../../group-strip/use-event-group-tree/use-event-group-tree";
import { useTableGroupsState } from "../../../../layout-database/use-table-groups-state/use-table-groups-state";
import { useTableGroups } from "../../../../layout-database/use-table-groups/use-table-groups";
import { useTable } from "../../../../layout-database/use-table/use-table";
import { useCalendarDays } from "../../../../query-data/use-calendar-days/use-calendar-days";

import type { UseRowBuildersResult } from "./use-row-builders.types";

// 🧩 Hook

/**
 * Gives the row builders functions.
 */
export function useRowBuilders(): UseRowBuildersResult {
  // 🪝 Hooks
  const { getRangeDates } = useCalendarDays();
  const { reduceTableGroups } = useTableGroupsState();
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
    reduceTableGroups,
    toResetKey,
    toTableRows,
  };
}
