import { useTable } from "../../../../layout-database/use-table/use-table";
import { useMetricTree } from "../../../../params/use-metric-tree/use-metric-tree";

import type { UseMetricHelpersResult } from "./use-metric-helpers.types";

// 🧩 Hook

/**
 * Gives the metric helpers functions.
 */
export function useMetricHelpers(): UseMetricHelpersResult {
  // 🪝 Hooks
  const { getSortMetric, sortMetricGroups } = useMetricTree();
  const { createTableNavigation } = useTable();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { createTableNavigation, getSortMetric, sortMetricGroups };
}
