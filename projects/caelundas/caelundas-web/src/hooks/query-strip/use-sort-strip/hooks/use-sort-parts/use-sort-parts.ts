import { useFacetMenu } from "../../../../controls/use-facet-menu/use-facet-menu";
import { useGroupStripItems } from "../../../../group-strip/use-group-strip-items/use-group-strip-items";
import { useMetricValues } from "../../../../layout-database/use-metric-values/use-metric-values";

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
