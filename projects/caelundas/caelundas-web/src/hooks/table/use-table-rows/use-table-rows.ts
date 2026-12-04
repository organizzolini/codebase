import { useEffect, useMemo, useRef as useReference } from "react";

import { useGroupCounts } from "../../table-groups/use-group-counts/use-group-counts";
import { useGroupsState } from "../../table-groups/use-groups-state/use-groups-state";
import { useTableModel } from "../use-table-model/use-table-model";

import type { UseTableGroupDataResult } from "../../table-groups/use-table-group-data/use-table-group-data.types";
import type { UseTableRowsResult } from "./use-table-rows.types";

// 🧩 Hook

/**
 * The table's rows, grouped, sorted and paged, with handlers to open, close and load more; only the first path starts open.
 */
export function useTableRows(
  data: UseTableGroupDataResult,
  groupColors?: ReadonlyMap<string, string>,
): UseTableRowsResult {
  // 🪝 Hooks
  const { toListStats } = useGroupCounts();
  const { dispatch, state } = useGroupsState();
  const { createRowColors, toTableRows } = useTableModel();
  const seenKey = useReference<null | string>(null);
  const {
    firstPath,
    groupIds,
    groupLevels,
    groups,
    levelIcons,
    listed,
    resetKey,
  } = data;

  // 🏗 Setup
  const rows = useMemo(
    () =>
      toTableRows(groups, listed, {
        expanded: state.expanded,
        isOrdered: true,
        limit: state.limit,
        limits: state.limits,
        pages: state.pages,
      }),
    [groups, listed, state.expanded, state.limit, state.limits, state.pages],
  );

  const nodeColors = useMemo(
    () => createRowColors(rows, groupColors),
    [createRowColors, groupColors, rows],
  );

  // 💪 Handlers
  const handlers = useMemo(
    () => ({
      more: (listId: string, shown: number) => {
        dispatch({ listId, shown, type: "more" });
      },
      toggle: (id: string) => {
        dispatch({ id, type: "toggle" });
      },
    }),
    [dispatch],
  );

  // ♻️ Lifecycle
  useEffect(() => {
    // The table's first groups, or the same data again, keep what is open: a metric layout may have opened groups on these very ids.
    const isSameData = seenKey.current === null || seenKey.current === resetKey;

    seenKey.current = resetKey;
    dispatch({
      firstPath,
      groupIds,
      groupLevels,
      type: isSameData ? "register" : "reset",
    });
    // The key is the data by value; the ids come from the same data.
  }, [dispatch, firstPath, groupIds, groupLevels, resetKey, seenKey]);
  useEffect(() => {
    dispatch({ stats: toListStats(groups, listed, rows), type: "set-stats" });
  }, [dispatch, groups, listed, rows]);

  // 🎁 Result
  return {
    levelIcons,
    more: handlers.more,
    nodeColors,
    rows,
    toggle: handlers.toggle,
  };
}
