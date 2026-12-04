import { METRIC_SLUG_PATTERN } from "../../calendar-metrics.constants";

import type { GroupSort } from "../../../../calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

// 🌎 Public Functions

/**
 * The metric a sort measures: its own, or the event count or first start; none for a name or order.
 */
export function getSortMetric(sort: GroupSort): string | undefined {
  if (sort.key === "count") {
    return "events";
  }

  if (sort.key === "first" || sort.key === "start") {
    return "first-start";
  }

  if (sort.key === "duration") {
    return "duration";
  }

  if (sort.key !== "metric" || sort.metric === undefined) {
    return undefined;
  }

  return METRIC_SLUG_PATTERN.test(sort.metric) ? sort.metric : undefined;
}

// 🔏 Private Functions
