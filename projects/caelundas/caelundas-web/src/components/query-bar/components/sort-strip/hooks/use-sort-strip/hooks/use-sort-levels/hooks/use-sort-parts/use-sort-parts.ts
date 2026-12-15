import { useMetricValues } from "../../../../../../../../../layouts/components/layout-database-metrics/hooks/use-metric-values/use-metric-values";
import { useFacetMenu } from "../../../../../../../../hooks/use-facet-menu/use-facet-menu";
import { useGroupStripItems } from "../../../../../../../../hooks/use-group-strip-items/use-group-strip-items";

import type { UseSortPartsResult } from "./use-sort-parts.types";

// 🧩 Hook

/**
 * Offers the sort strip's rows: whether one is offered, moving a list item, and resolving metrics.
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
