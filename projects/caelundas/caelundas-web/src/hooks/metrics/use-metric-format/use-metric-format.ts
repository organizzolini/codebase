import { useMemo } from "react";

import {
  COUNT_FORMAT,
  EMPTY_VALUE,
  INSTANT_FORMATS,
  SHARE_FORMAT,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.constants";
import { useDurationSpan } from "../use-duration-span/use-duration-span";

import type {
  MetricDescriptor,
  MetricValue,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { UseMetricFormatResult } from "./use-metric-format.types";

// 🧩 Hook

/**
 * Writes a metric's value, and how it moved, as text by its unit.
 */
export function useMetricFormat(): UseMetricFormatResult {
  // 🪝 Hooks
  const { formatDurationSpan } = useDurationSpan();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * An instant as a date and time in a zone.
     */
    const formatInstant = (
      epochMilliseconds: number,
      timeZone: string,
    ): string => {
      let format = INSTANT_FORMATS.get(timeZone);

      if (format === undefined) {
        format = new Intl.DateTimeFormat("en-US", {
          dateStyle: "medium",
          timeStyle: "short",
          timeZone,
        });
        INSTANT_FORMATS.set(timeZone, format);
      }

      return format.format(epochMilliseconds);
    };
    /**
     * One metric's value among a group's or the total's, or nothing when it was not asked for.
     */
    const findMetricValue = (
      values: readonly MetricValue[],
      slug: string,
    ): MetricValue | undefined => {
      for (const candidate of values) {
        if (candidate.metric === slug) {
          return candidate;
        }
      }

      return undefined;
    };
    /**
     * A metric's number as text, by its unit: separated counts, a span of time, a percent, or a date and time in the zone.
     */
    const formatMetricValue = (
      metric: Readonly<MetricDescriptor>,
      value: null | number,
      timeZone = "UTC",
    ): string => {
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
    };

    return { findMetricValue, formatMetricValue };
  }, [formatDurationSpan]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
