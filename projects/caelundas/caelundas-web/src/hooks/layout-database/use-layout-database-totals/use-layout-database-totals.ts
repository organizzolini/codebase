import { useLayoutMetricGroups } from "../use-layout-metric-groups/use-layout-metric-groups";
import { useLayoutMetrics } from "../use-layout-metrics/use-layout-metrics";
import { useMetricCatalog } from "../use-metric-catalog/use-metric-catalog";

import { useTotals } from "./hooks/use-totals/use-totals";

import type {
  UseLayoutDatabaseTotalsOptions,
  UseLayoutDatabaseTotalsResult,
} from "./use-layout-database-totals.types";

// 🧩 Hook

/**
 * Gives the totals layout a card for each metric measured, with the groups it breaks down into and which of them are open.
 */
export function useLayoutDatabaseTotals(
  options: UseLayoutDatabaseTotalsOptions,
): UseLayoutDatabaseTotalsResult {
  // 🪝 Hooks
  const { toTotalsCards } = useTotals();
  const { catalog } = useMetricCatalog();
  const read = useLayoutMetrics(options);
  const { data, expanded, toggle } = useLayoutMetricGroups(read.data, {
    rootsUntilTouched: true,
    sort: options.sort,
  });

  // 🏗 Setup
  const cards = toTotalsCards(data?.total ?? [], catalog.bySlug);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    cards,
    data,
    error: read.error,
    expanded,
    refetch: read.refetch,
    status: read.status,
    toggle,
  };
}
