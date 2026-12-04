import { createElement, useMemo } from "react";

import { METRIC_BRANCHES } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.constants";
import { TagIcon } from "../../../components/calendar-query/tag-icon/tag-icon";

import type {
  MetricCatalog,
  MetricDescriptor,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { CalendarViewName } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { UseMetricOptionsResult } from "./use-metric-options.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Offers the metrics as the picker's nested choices.
 */
export function useMetricOptions(): UseMetricOptionsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Whether a metric is a date, not a duration or a count, so a chart's axis cannot scale it.
     */
    const isInstantMetric = (
      metric: Readonly<MetricDescriptor> | undefined,
    ): boolean => {
      return metric?.unit === "INSTANT";
    };
    /**
     * Whether the picker offers a metric on a view: the Charts leave out the dates.
     */
    const isOffered = (
      metric: Readonly<MetricDescriptor>,
      view?: CalendarViewName,
    ): boolean => {
      return view !== "charts" || !isInstantMetric(metric);
    };
    /**
     * A metric as a row of the picker.
     */
    const toMetricItem = (metric: Readonly<MetricDescriptor>): CascaderNode => {
      return {
        description: metric.note,
        icon: createElement(TagIcon, { name: metric.icon }),
        keywords: [metric.name],
        label: metric.name,
        value: metric.slug,
      };
    };
    /**
     * The picker's nested choices: the catalog's metrics under Counts, Durations, Share of time and Times, each with its icon and note.
     */
    const getMetricOptions = (
      catalog: Readonly<MetricCatalog>,
      view?: CalendarViewName,
    ): CascaderNode[] => {
      const options: CascaderNode[] = [];

      for (const branch of METRIC_BRANCHES) {
        const offered = catalog.metrics.filter(
          (metric) => metric.unit === branch.unit && isOffered(metric, view),
        );

        if (offered.length > 0) {
          options.push({
            children: offered.map((metric) => toMetricItem(metric)),
            icon: createElement(TagIcon, { name: branch.icon }),
            label: branch.label,
            value: branch.value,
          });
        }
      }

      return options;
    };

    return { getMetricOptions, isInstantMetric };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
