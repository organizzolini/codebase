import { useMemo } from "react";

import { useEventCompare } from "./hooks/use-event-compare/use-event-compare";
import { useEventSort } from "./hooks/use-event-sort/use-event-sort";

import type { UseGroupSortingResult } from "./use-group-sorting.types";

// 🧩 Hook

/**
 * Ranks and sorts groups and their events.
 */
export function useGroupSorting(): UseGroupSortingResult {
  // 🪝 Hooks

  const { compareEvents, isEventSort, measureGroup, rankEvents } =
    useEventCompare();

  const { createTagRanks, sortGroupEvents, sortListedEvents } = useEventSort({
    compareEvents,
    isEventSort,
    rankEvents,
  });

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    return { createTagRanks, measureGroup, sortGroupEvents, sortListedEvents };
  }, [
    isEventSort,
    rankEvents,
    compareEvents,
    measureGroup,
    createTagRanks,
    sortGroupEvents,
    sortListedEvents,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
