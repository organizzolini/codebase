import { useMemo } from "react";

import { METRIC_SLUG_PATTERN } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.constants";

import type { GroupSort } from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseMetricSortResult } from "./use-metric-sort.types";

// 🧩 Hook

/**
 * Reads the metric a sort orders by.
 */
export function useMetricSort(): UseMetricSortResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The metric a sort measures: its own, the count or first start. */
    const getSortMetric = (sort: GroupSort): string | undefined => {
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
    };

    return { getSortMetric };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
