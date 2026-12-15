import { useCallback } from "react";

import { retryLevels } from "../../../../hooks/use-layout-metric-groups/use-layout-metric-groups.utilities";
import { useMetricCatalog } from "../../../../hooks/use-metric-catalog/use-metric-catalog";
import { useTotals } from "../use-totals/use-totals";

import type {
  UseLayoutDatabaseTotalsData,
  UseLayoutDatabaseTotalsResult,
} from "./use-layout-database-totals.types";

// 🧩 Hook

/**
 * Gives the totals layout a card per metric, the groups it breaks down into, and which are open.
 */
export function useLayoutDatabaseTotals(
  data: Readonly<UseLayoutDatabaseTotalsData>,
): UseLayoutDatabaseTotalsResult {
  const { grouped, levels, read } = data;
  const { expanded, groups, hasLoaded, toggle } = grouped;

  // 🪝 Hooks
  const { toTotalsCards } = useTotals();
  const { catalog } = useMetricCatalog();

  // 🏗 Setup
  const cards = toTotalsCards(read.data?.total ?? [], catalog.bySlug);

  // A retry asks the whole set again, and what did not load of the groups.
  const refetch = useCallback((): void => {
    read.refetch();
    retryLevels(levels, expanded);
  }, [expanded, levels, read]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    cards,
    data: read.data,
    error: read.error,
    expanded,
    groups,
    isLoading: levels.isLoading && !hasLoaded,
    readError: levels.error,
    refetch,
    status: read.status,
    toggle,
  };
}
