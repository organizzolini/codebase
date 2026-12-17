import { createElement, useCallback } from "react";

import { METRIC_BRANCHES } from "../../../components/layouts/layout-database-metrics/layout-database-metrics.constants";
import { TagIcon } from "../../../components/tags/tag-icon/tag-icon";

import {
  listChartMetrics,
  resolveMetrics,
} from "./use-metric-options.utilities";

import type { MetricCatalog } from "../../../components/layouts/layout-database-metrics/layout-database-metrics.types";
import type { MetricFieldsFragment } from "../../../graphql/generated/operations";
import type { LayoutName } from "../../layouts/use-layout-parameters/layout-names.types";
import type { UseMetricOptionsResult } from "./use-metric-options.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Offers the picker's metrics, and resolves the metrics a layout shows.
 */
export function useMetricOptions(): UseMetricOptionsResult {
  // 🪝 Hooks

  // 🏗 Setup
  // Whether a metric is a date, not a duration or a count, so a chart's axis cannot scale it.
  const isInstantMetric = useCallback(
    (metric: Readonly<MetricFieldsFragment> | undefined): boolean =>
      metric?.unit === "INSTANT",
    [],
  );

  // Whether the picker offers a metric on a layout: the Charts leave out the dates.
  const isOffered = useCallback(
    (metric: Readonly<MetricFieldsFragment>, layout?: LayoutName): boolean =>
      layout !== "charts" || !isInstantMetric(metric),
    [isInstantMetric],
  );

  // A metric as a row of the picker.
  const toMetricItem = useCallback(
    (metric: Readonly<MetricFieldsFragment>): CascaderNode => ({
      description: metric.note,
      icon: createElement(TagIcon, { name: metric.icon }),
      keywords: [metric.name],
      label: metric.name,
      value: metric.slug,
    }),
    [],
  );

  // The picker's nested choices: the catalog's metrics under Counts, Durations, Share of time and Times, each with its icon and note.
  const getMetricOptions = useCallback(
    (catalog: Readonly<MetricCatalog>, layout?: LayoutName): CascaderNode[] => {
      const options: CascaderNode[] = [];

      for (const branch of METRIC_BRANCHES) {
        const offered = catalog.metrics.filter(
          (metric) => metric.unit === branch.unit && isOffered(metric, layout),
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
    },
    [isOffered, toMetricItem],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    getMetricOptions,
    isInstantMetric,
    listChartMetrics,
    resolveMetrics,
  };
}
