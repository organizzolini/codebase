import { useFacetMenu } from "../../../../controls/use-facet-menu/use-facet-menu";
import { useGroupStripItems } from "../../../../group-strip/use-group-strip-items/use-group-strip-items";
import { useMetricValues } from "../../../../layout-database/use-metric-values/use-metric-values";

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
