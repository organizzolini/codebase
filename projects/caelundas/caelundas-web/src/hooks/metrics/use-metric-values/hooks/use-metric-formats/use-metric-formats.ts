import { useCallback } from "react";

import {
  INSTANT_FORMATS,
  PERCENT_FORMAT,
} from "../../../../../components/layouts/layout-database-metrics/layout-database-metrics.constants";

import type { MetricValueFieldsFragment } from "../../../../../graphql/generated/operations";
import type { UseMetricFormatsResult } from "./use-metric-formats.types";

// 🧩 Hook

/**
 * Writes the parts of a metric's value and change: finding a value, an instant as text, and a change as a percent.
 */
export function useMetricFormats(): UseMetricFormatsResult {
  // 🪝 Hooks

  // 🏗 Setup
  // One metric's value among a group's or the total's, or nothing when it was not asked for.
  const findMetricValue = useCallback<
    UseMetricFormatsResult["findMetricValue"]
  >((values, slug) => {
    let found: MetricValueFieldsFragment | undefined;

    for (const candidate of values) {
      if (candidate.metric === slug) {
        found = candidate;
        break;
      }
    }

    return found;
  }, []);

  // A change in percent as text with its sign; empty when there is none, or it rounds to none.
  const formatChangePercent = useCallback<
    UseMetricFormatsResult["formatChangePercent"]
  >((percent) => {
    if (percent === null || percent === 0) {
      return "";
    }

    return `${percent > 0 ? "+" : "-"}${PERCENT_FORMAT.format(Math.abs(percent))}%`;
  }, []);

  // An instant as a date and time in a zone.
  const formatInstant = useCallback<UseMetricFormatsResult["formatInstant"]>(
    (epochMilliseconds, timeZone) => {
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
    },
    [],
  );

  // A change as a percent of the previous value, to one decimal; none when the previous was none.
  const toChangePercent = useCallback<
    UseMetricFormatsResult["toChangePercent"]
  >(
    (delta, previous) =>
      previous === 0
        ? null
        : Math.round((delta / Math.abs(previous)) * 1000) / 10,
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    findMetricValue,
    formatChangePercent,
    formatInstant,
    toChangePercent,
  };
}
