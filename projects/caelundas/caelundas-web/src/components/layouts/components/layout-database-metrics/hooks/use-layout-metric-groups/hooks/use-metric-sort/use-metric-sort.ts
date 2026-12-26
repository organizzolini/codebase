import { isMetricName } from "../../../use-metric-catalog/use-metric-catalog.utilities";

import type { SortLevelInput } from "../../../../../../../../graphql/generated/operations";
import type { MetricCatalog } from "../../../../layout-database-metrics.types";
import type { UseMetricSortResult } from "./use-metric-sort.types";

// 🧩 Hook

/**
 * Picks the sorts the client applies to the metric groups.
 */
export function useMetricSort(): UseMetricSortResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toMetricSort };
}

// 🔏 Private Functions

/**
 * The sorts the client applies: the leading metric ones; the API's order holds from the first other.
 */
function toMetricSort(
  catalog: Readonly<MetricCatalog>,
  sort: readonly SortLevelInput[] | undefined,
): SortLevelInput[] {
  const levels = sort ?? [];
  const other = levels.findIndex(
    ({ field }) => field !== "duration" && !isMetricName(catalog, field),
  );

  return levels.slice(0, other === -1 ? levels.length : other);
}
