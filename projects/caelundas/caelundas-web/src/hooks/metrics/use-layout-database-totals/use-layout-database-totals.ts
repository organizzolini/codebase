import { useMetricCatalog } from "../use-metric-catalog/use-metric-catalog";

import { useTotals } from "./hooks/use-totals/use-totals";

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

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    cards,
    data: read.data,
    expanded,
    groups,
    isLoading: levels.isLoading && !hasLoaded,
    readError: levels.error,
    status: read.status,
    toggle,
  };
}
