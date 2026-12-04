import { useMemo } from "react";

import type {
  TableGroupsAction,
  TableGroupsState,
  TableListStats,
} from "../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.types";
import type { UseGroupPagesResult } from "./use-group-pages.types";

// 🧩 Hook

/**
 * Reduces how many rows each list of the table shows, and what is stored of them.
 */
export function useGroupPages(): UseGroupPagesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Whether two lists' sizes are the same.
     */
    const areSameStats = (
      left: TableListStats,
      right: TableListStats,
    ): boolean => {
      return (
        left.longest === right.longest &&
        left.shown === right.shown &&
        left.total === right.total
      );
    };
    /**
     * The state after a change to the page size, the pages loaded, a list's own loading, or the lists' sizes.
     */
    const reducePageActions = (
      state: TableGroupsState,
      action: Extract<
        TableGroupsAction,
        { type: "more" | "set-limit" | "set-pages" | "set-stats" }
      >,
    ): TableGroupsState => {
      if (action.type === "more") {
        return {
          ...state,
          limits: new Map([
            ...state.limits,
            [action.listId, action.shown + state.limit],
          ]),
        };
      }

      if (action.type === "set-limit") {
        return { ...state, limit: action.limit, limits: new Map(), pages: 1 };
      }

      if (action.type === "set-pages") {
        return {
          ...state,
          limits: new Map(),
          pages: Math.max(1, action.pages),
        };
      }

      return areSameStats(state.stats, action.stats)
        ? state
        : { ...state, stats: action.stats };
    };

    return { reducePageActions };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
