import { TOTAL_DURATION_NAME } from "../../../../../../../calendar-frame/events-api.constants";

import type { SortingFacetInput } from "../../../../../../../../graphql/generated/operations";
import type { MetricCatalog } from "../../../../layout-database-metrics.types";

// 🌎 Public Functions

/**
 * A sort's metric: its own, event count or first start, else none.
 */
export function getSortMetric(
  catalog: Readonly<MetricCatalog>,
  { field }: SortingFacetInput,
): string | undefined {
  if (field === "count") {
    return "events";
  }

  if (field === "start") {
    return "first-start";
  }

  // The link names the duration metric in full, and the catalog by its slug.
  const slug = field === TOTAL_DURATION_NAME ? "duration" : field;

  return catalog.bySlug.has(slug) ? slug : undefined;
}

// 🔏 Private Functions
