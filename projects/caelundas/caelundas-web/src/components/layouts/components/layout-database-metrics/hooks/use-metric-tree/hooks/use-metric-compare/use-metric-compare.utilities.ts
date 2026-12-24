import { isMetricName } from "../../../use-metric-catalog/use-metric-catalog.utilities";

import type { SortLevelInput } from "../../../../../../../../graphql/generated/operations";
import type { MetricCatalog } from "../../../../layout-database-metrics.types";

// 🌎 Public Functions

/**
 * A sort's metric: its own, event count or first start, else none.
 */
export function getSortMetric(
  catalog: Readonly<MetricCatalog>,
  { field }: SortLevelInput,
): string | undefined {
  if (field === "count") {
    return "events";
  }

  if (field === "start") {
    return "first-start";
  }

  return field === "duration" || isMetricName(catalog, field)
    ? field
    : undefined;
}

// 🔏 Private Functions
