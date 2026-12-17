import { METRIC_SLUG_PATTERN } from "../../../../../components/layouts/layout-database-metrics/layout-database-metrics.constants";

import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";

// 🌎 Public Functions

/**
 * A sort's metric: its own, event count or first start, else none.
 */
export function getSortMetric(sort: QuerySortLevel): string | undefined {
  if (sort.sortKey === "COUNT") {
    return "events";
  }

  if (sort.sortKey === "START") {
    return "first-start";
  }

  if (sort.sortKey === "DURATION") {
    return "duration";
  }

  if (
    sort.sortKey !== "METRIC" ||
    sort.metric === undefined ||
    sort.metric === null
  ) {
    return undefined;
  }

  return METRIC_SLUG_PATTERN.test(sort.metric) ? sort.metric : undefined;
}

// 🔏 Private Functions
