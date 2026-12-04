import { useMemo } from "react";

import {
  COUNT_FORMAT,
  MINUTE_MILLISECONDS,
  PERCENT_FORMAT,
  SHARE_FORMAT,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.constants";
import { COMPACT_SPAN } from "../../../components/calendar-display/calendar-metrics/components/calendar-metrics-span/calendar-metrics-span.constants";
import { useDurationSpan } from "../use-duration-span/use-duration-span";

import type {
  MetricChange,
  MetricDescriptor,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { UseMetricChangeResult } from "./use-metric-change.types";

// 🧩 Hook

/**
 * Writes how a metric moved from the previous period: its change in units, its percent and its direction.
 */
export function useMetricChange(): UseMetricChangeResult {
  // 🪝 Hooks
  const { formatDurationSpan } = useDurationSpan();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * A change in percent as text with its sign; empty when there is none, or it rounds to none.
     */
    const formatChangePercent = (percent: null | number): string => {
      if (percent === null || percent === 0) {
        return "";
      }

      return `${percent > 0 ? "+" : "-"}${PERCENT_FORMAT.format(Math.abs(percent))}%`;
    };
    /**
     * A change in a metric's units, without its sign.
     */
    const formatDelta = (
      metric: Readonly<MetricDescriptor>,
      amount: number,
    ): string => {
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
    };
    /**
     * A change as a percent of the previous value, to one decimal; none when the previous was none.
     */
    const toChangePercent = (
      delta: number,
      previous: number,
    ): null | number => {
      return previous === 0
        ? null
        : Math.round((delta / Math.abs(previous)) * 1000) / 10;
    };
    /**
     * How a metric moved from the previous period: the change in its units, its percent, and its direction; nothing without a previous value.
     */
    const formatMetricChange = (
      metric: Readonly<MetricDescriptor>,
      value: null | number,
      previous: null | number,
    ): MetricChange => {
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
    };

    return { formatMetricChange };
  }, [formatDurationSpan]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
