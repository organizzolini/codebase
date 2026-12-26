import { useMemo } from "react";

import { useLevelIcons } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-level-icons/use-level-icons";
import { listLevelKeys } from "../../../../../../../query-bar/hooks/use-group-query/event-group-layouts.utilities";
import { useEventColors } from "../../../../../../hooks/use-group-colorings/hooks/use-event-colors/use-event-colors";

import { toFlatRows, toLevelRows } from "./use-table-rows.utilities";

import type {
  UseTableRowsData,
  UseTableRowsOptions,
  UseTableRowsResult,
} from "./use-table-rows.types";

// 🧩 Hook

/**
 * The table's rows, with handlers to open, close and load more of a group: grouped, the groups its levels read; ungrouped, its page's events.
 */
export function useTableRows(
  options: UseTableRowsOptions,
  data: UseTableRowsData,
): UseTableRowsResult {
  const { colorOf, events, firstPosition, grouping } = options;
  const { levels, open } = data;
  const { dispatch, state } = open;
  const { failed, groups, loadMore, loadMoreEvents, pages } = levels;

  // 🪝 Hooks
  const { colorEvents } = useEventColors();
  const { getLevelIcons } = useLevelIcons();

  // 🏗 Setup
  const levelsKey = listLevelKeys(grouping)
    .map((level) => (level.length === 1 ? level[0] : ""))
    .join("|");
  const levelIcons = useMemo(
    () => getLevelIcons(levelsKey),
    [getLevelIcons, levelsKey],
  );
  const rows = useMemo(
    () =>
      grouping.levels.length === 0
        ? toFlatRows(events, firstPosition)
        : toLevelRows(groups ?? [], {
            colorEvents: (list) =>
              colorEvents(list, colorOf !== undefined, colorOf),
            expanded: state.expanded,
            failed,
            pages,
          }),
    [
      colorEvents,
      colorOf,
      events,
      failed,
      firstPosition,
      groups,
      grouping.levels.length,
      pages,
      state.expanded,
    ],
  );

  // 💪 Handlers
  const handlers = useMemo(
    () => ({
      // A list that is a level of groups pages the groups; any other is a group's events.
      more: (listId: string) => {
        const read = pages.has(listId) ? loadMore : loadMoreEvents;
        read(listId);
      },
      toggle: (id: string) => {
        dispatch({ id, type: "toggle" });
      },
    }),
    [dispatch, loadMore, loadMoreEvents, pages],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { levelIcons, more: handlers.more, rows, toggle: handlers.toggle };
}
