import { useLayoutMetricGroups } from "../use-layout-metric-groups/use-layout-metric-groups";
import { retryLevels } from "../use-layout-metric-groups/use-layout-metric-groups.utilities";
import { useMetricCatalog } from "../use-metric-catalog/use-metric-catalog";

import { useTotals } from "./hooks/use-totals/use-totals";

import type {
  UseLayoutDatabaseTotalsData,
  UseLayoutDatabaseTotalsOptions,
  UseLayoutDatabaseTotalsResult,
} from "./use-layout-database-totals.types";

// 🧩 Hook

/**
 * Gives the totals layout a card per metric, the groups it breaks down into, and which are open.
 */
export function useLayoutDatabaseTotals(
  options: UseLayoutDatabaseTotalsOptions,
  data: Readonly<UseLayoutDatabaseTotalsData>,
): UseLayoutDatabaseTotalsResult {
  const { levels, open, read } = data;

  // 🪝 Hooks
  const { toTotalsCards } = useTotals();
  const { catalog } = useMetricCatalog();
  const { expanded, groups, hasLoaded, toggle } = useLayoutMetricGroups(
    levels,
    { open, sort: options.sort },
  );

  // 🏗 Setup
  const cards = toTotalsCards(read.data?.total ?? [], catalog.bySlug);

  // 💪 Handlers
  // A retry asks the whole set again, and what did not load of the groups.
  const refetch = (): void => {
    read.refetch();
    retryLevels(levels, expanded);
  };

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
