import { useCallback } from "react";

import { useDurationSpan } from "../use-metric-values/hooks/use-duration-span/use-duration-span";
import { COMPACT_SPAN } from "../use-metric-values/hooks/use-duration-span/use-duration-span.constants";
import { useMetricValues } from "../use-metric-values/use-metric-values";

import type { MetricFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { UseMetricCompactResult } from "./use-metric-compact.types";

// 🧩 Hook

/**
 * Writes a metric's number in little room: durations as three abbreviated units, anything else in full.
 */
export function useMetricCompact(): UseMetricCompactResult {
  // 🪝 Hooks
  const { formatMetricValue } = useMetricValues();
  const { formatDurationSpan } = useDurationSpan();

  // 🏗 Setup
  // A metric's number in little room: durations as abbreviated spans of three units, anything else as formatMetricValue writes it.
  const formatMetricValueCompact = useCallback(
    (
      metric: Readonly<MetricFieldsFragment>,
      value: null | number,
      timeZone = "UTC",
    ): string => {
      if (value !== null && metric.unit === "DURATION") {
        return formatDurationSpan(value, COMPACT_SPAN);
      }

      return formatMetricValue(metric, value, timeZone);
    },
    [formatDurationSpan, formatMetricValue],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { formatMetricValueCompact };
}
