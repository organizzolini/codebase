import { useMetricValues } from "../../../../../../../../../layouts/components/metrics/hooks/use-metric-values/use-metric-values";
import { useGroupStripItems } from "../../../../../../../filter-strip/hooks/use-group-strip-items/use-group-strip-items";
import { useFacetMenu } from "../../../../../../../select-strip/hooks/use-facet-menu/use-facet-menu";

import type { UseSortPartsResult } from "./use-sort-parts.types";

// 🧩 Hook

/**
 * Gives the sort parts functions.
 */
export function useSortParts(): UseSortPartsResult {
  // 🪝 Hooks
  const { resolveMetrics } = useMetricValues();
  const { moveListItem } = useFacetMenu();
  const { isOfferedRow } = useGroupStripItems();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { isOfferedRow, moveListItem, resolveMetrics };
}
