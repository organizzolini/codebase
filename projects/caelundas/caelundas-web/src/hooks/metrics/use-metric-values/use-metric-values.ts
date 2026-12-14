import { useCallback } from "react";

import {
  COUNT_FORMAT,
  EMPTY_VALUE,
  MINUTE_MILLISECONDS,
  SHARE_FORMAT,
} from "../../../components/layouts/layout-database-metrics/layout-database-metrics.constants";

import { useDurationSpan } from "./hooks/use-duration-span/use-duration-span";
import { COMPACT_SPAN } from "./hooks/use-duration-span/use-duration-span.constants";
import { useMetricFormats } from "./hooks/use-metric-formats/use-metric-formats";

import type { MetricFieldsFragment } from "../../../graphql/generated/operations";
import type { UseMetricValuesResult } from "./use-metric-values.types";

// 🧩 Hook

/**
 * Reads and writes metric values and changes: a value as text, and how it moved from the previous period.
 */
export function useMetricValues(): UseMetricValuesResult {
  // 🪝 Hooks
  const { formatDurationSpan } = useDurationSpan();
  const {
    findMetricValue,
    formatChangePercent,
    formatInstant,
    toChangePercent,
  } = useMetricFormats();

  // 🏗 Setup
  // A change in a metric's units, without its sign.
  const formatDelta = useCallback(
    (metric: Readonly<MetricFieldsFragment>, amount: number): string => {
      if (metric.unit === "DURATION") {
        return formatDurationSpan(amount, COMPACT_SPAN);
      }

      if (metric.unit === "INSTANT") {
        return formatDurationSpan(amount / MINUTE_MILLISECONDS, COMPACT_SPAN);
      }

      if (metric.unit === "NONE") {
        return `${SHARE_FORMAT.format(amount)} pts`;
      }

      const noun = metric.name.toLowerCase();
      // A single one drops the trailing s of each word: `1 day with event`.
      const named = amount === 1 ? noun.replaceAll(/s(?=\s|$)/gu, "") : noun;

      return `${COUNT_FORMAT.format(amount)} ${named}`;
    },
    [formatDurationSpan],
  );

  // How a metric moved from the previous period: the change in its units, its percent, and its direction; nothing without a previous value.
  const formatMetricChange = useCallback<
    UseMetricValuesResult["formatMetricChange"]
  >(
    (metric, value, previous) => {
      if (previous === null) {
        return { direction: "flat", percent: null, percentText: "", text: "" };
      }

      const delta = (value ?? 0) - previous;
      const percent = toChangePercent(delta, previous);

      if (delta === 0) {
        return {
          direction: "flat",
          percent,
          percentText: percent === null ? "" : "0%",
          text: "No change",
        };
      }

      return {
        direction: delta > 0 ? "up" : "down",
        percent,
        percentText: formatChangePercent(percent),
        text: `${delta > 0 ? "+" : "-"}${formatDelta(metric, Math.abs(delta))}`,
      };
    },
    [formatChangePercent, formatDelta, toChangePercent],
  );

  // A metric's number as text, by its unit: separated counts, a span of time, a percent, or a date and time in the zone.
  const formatMetricValue = useCallback<
    UseMetricValuesResult["formatMetricValue"]
  >(
    (metric, value, timeZone = "UTC") => {
      if (value === null) {
        return EMPTY_VALUE;
      }

      if (metric.unit === "DURATION") {
        return formatDurationSpan(value);
      }

      if (metric.unit === "NONE") {
        return `${SHARE_FORMAT.format(value)}%`;
      }

      return metric.unit === "INSTANT"
        ? formatInstant(value, timeZone)
        : COUNT_FORMAT.format(value);
    },
    [formatDurationSpan, formatInstant],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { findMetricValue, formatMetricChange, formatMetricValue };
}
