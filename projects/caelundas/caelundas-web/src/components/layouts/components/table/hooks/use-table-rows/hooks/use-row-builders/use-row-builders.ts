import { useEventGroupTree } from "../../../../../timeline/hooks/use-timeline/hooks/use-event-group-tree/use-event-group-tree";
import { useCalendarDays } from "../../../../../week/components/calendar-all-day/hooks/use-calendar-days/use-calendar-days";
import { useTableGroupsState } from "../../../../components/table-groups-provider/hooks/use-table-groups-state/use-table-groups-state";
import { useTableGroups } from "../../../use-table-groups/use-table-groups";
import { useTable } from "../../../use-table/use-table";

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
