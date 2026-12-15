import { useMetricCatalog } from "../../../../hooks/use-metric-catalog/use-metric-catalog";
import { useTotals } from "../use-totals/use-totals";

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
  const { groups, read } = options;
  const { data, expanded, toggle } = groups;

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
