import { METRIC_SORT_PATTERN } from "../../../../../../../query-bar/query-string.constants";

import type { SortLevelInput } from "../../../../../../../../graphql/generated/operations";

// 🌎 Public Functions

/**
 * A sort's metric: its own, event count or first start, else none.
 */
export function getSortMetric({ field }: SortLevelInput): string | undefined {
  if (field === "count") {
    return "events";
  }

  if (field === "start") {
    return "first-start";
  }

  return field === "duration" || METRIC_SORT_PATTERN.test(field)
    ? field
    : undefined;
}

// 🔏 Private Functions
