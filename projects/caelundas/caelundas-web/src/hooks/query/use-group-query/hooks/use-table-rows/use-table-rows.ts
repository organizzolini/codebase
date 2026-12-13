import { useMemo } from "react";

import { useRowBuilders } from "../use-row-builders/use-row-builders";

import { toGroupNodes, toLevelRows } from "./use-table-rows.utilities";

import type {
  UseTableRowsData,
  UseTableRowsOptions,
  UseTableRowsResult,
} from "./use-table-rows.types";

// 🧩 Hook

/**
 * The table's rows, with handlers to open, close and load more of a group: a grouped table lists the groups its levels read, an ungrouped one the events of its page.
 */
export function useTableRows(
  options: UseTableRowsOptions,
  data: UseTableRowsData,
): UseTableRowsResult {
  const { colorOf, events, firstPosition, grouping } = options;
  const { levels, open } = data;
  const { dispatch, state } = open;
  const { error, groups, loadMore, loadMoreEvents, pages } = levels;

  // 🪝 Hooks
  const { colorEvents, getLevelIcons, toTableRows } = useRowBuilders();

  // 🏗 Setup
  const levelsKey = grouping.map((level) => level.field).join("|");
  const levelIcons = useMemo(
    () => getLevelIcons(levelsKey),
    [getLevelIcons, levelsKey],
  );
  const rows = useMemo(
    () =>
      grouping.length === 0
        ? toTableRows([], events, {
            expanded: state.expanded,
            firstPosition,
            isOrdered: true,
            limits: state.limits,
          })
        : toLevelRows(groups ?? [], {
            colorEvents: (list) =>
              colorEvents(list, colorOf !== undefined, colorOf),
            expanded: state.expanded,
            nodes: toGroupNodes(groups ?? []).index,
            pages,
          }),
    [
      colorEvents,
      colorOf,
      events,
      firstPosition,
      groups,
      grouping.length,
      pages,
      state.expanded,
      state.limits,
      toTableRows,
    ],
  );

  // 💪 Handlers
  const handlers = useMemo(
    () => ({
      // A list that is a level of groups pages the groups; any other is a group's events.
      more: (listId: string) => {
        void (pages.has(listId) ? loadMore(listId) : loadMoreEvents(listId));
      },
      toggle: (id: string) => {
        dispatch({ id, type: "toggle" });
      },
    }),
    [dispatch, loadMore, loadMoreEvents, pages],
  );

  // ♻️ Lifecycle

  // 🏁 Early Returns
  // A failed first read shows as the page's error, as a failed load does; a failed Show more leaves the rows that are there.
  if (error !== null && groups === null) {
    throw error;
  }

  // 🎁 Result
  return { levelIcons, more: handlers.more, rows, toggle: handlers.toggle };
}
