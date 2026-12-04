import { useCallback } from "react";

import { formatMetricValue } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.utilities";
import { COMPACT_SPAN } from "../../../components/calendar-display/calendar-metrics/components/calendar-metrics-span/calendar-metrics-span.constants";
import { formatDurationSpan } from "../../../components/calendar-display/calendar-metrics/components/calendar-metrics-span/calendar-metrics-span.utilities";

import type { MetricDescriptor } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { UseCompactMetricFormatResult } from "./use-compact-metric-format.types";

// 🧩 Hook

/**
 * Writes a metric's number in little room: durations as abbreviated spans of three units, anything else as formatMetricValue writes it.
 */
export function useCompactMetricFormat(): UseCompactMetricFormatResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const formatMetricValueCompact = useCallback(
    (
      metric: Readonly<MetricDescriptor>,
      value: null | number,
      timeZone = "UTC",
    ): string => {
      if (value !== null && metric.unit === "DURATION") {
        return formatDurationSpan(value, COMPACT_SPAN);
      }

      return formatMetricValue(metric, value, timeZone);
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { formatMetricValueCompact };
}
