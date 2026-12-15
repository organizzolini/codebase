import { useTable } from "../../../../layout-database-table/use-table/use-table";
import { useLayoutGroupsState } from "../../../../layouts/use-layout-groups-state/use-layout-groups-state";
import { useEventColors } from "../../../../query-data/use-event-colors/use-event-colors";
import { useLevelIcons } from "../../../../query-data/use-level-icons/use-level-icons";
import { useRangeDates } from "../../../../query-data/use-range-dates/use-range-dates";

import type { UseRowBuildersResult } from "./use-row-builders.types";

// 🧩 Hook

/**
 * Gathers the helpers that build table rows: event colors, level icons, the days of a range, the shared state's reducer and the flat rows.
 */
export function useRowBuilders(): UseRowBuildersResult {
  // 🪝 Hooks
  const { getRangeDates } = useRangeDates();
  const { reduceLayoutGroups } = useLayoutGroupsState();
  const { getLevelIcons } = useLevelIcons();
  const { toTableRows } = useTable();
  const { colorEvents } = useEventColors();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    colorEvents,
    getLevelIcons,
    getRangeDates,
    reduceLayoutGroups,
    toTableRows,
  };
}
