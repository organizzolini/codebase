import { useCallback } from "react";

import { PERCENT_SCALE } from "../../../../../components/layouts/layout-database-charts/layout-database-charts.constants";

import type {
  ChartBarOptions,
  ChartSegment,
} from "../../../../../components/layouts/layout-database-charts/layout-database-charts.types";
import type {
  MetricGroup,
  MetricNode,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { MetricFieldsFragment } from "../../../../../graphql/generated/operations";
import type {
  UseChartSegmentsInput,
  UseChartSegmentsResult,
} from "./use-chart-segments.types";

// 🧩 Hook

/**
 * Builds the pieces a group's bar is drawn from, each with its share of the whole.
 */
export function useChartSegments(
  input: Readonly<UseChartSegmentsInput>,
): UseChartSegmentsResult {
  // 🪝 Hooks
  const { findMetricValue } = input;

  // 🏗 Setup
  // A ratio as a whole percent, such as `40%`.
  const formatShare = useCallback(
    (ratio: number): string => `${String(Math.round(ratio * PERCENT_SCALE))}%`,
    [],
  );

  // What a group's bar is drawn from: the child tags it previews for a metric that adds up, else the group whole.
  const listParts = useCallback(
    (
      node: MetricNode,
      metric: Readonly<MetricFieldsFragment>,
    ): readonly MetricGroup[] => {
      const previews = node.group.previews ?? [];

      return previews.length > 0 && metric.additive ? previews : [node.group];
    },
    [],
  );

  // The pieces a group's bar is drawn from, each in its color with its share of every bar shown.
  const toSegments = useCallback(
    (
      node: MetricNode,
      metric: Readonly<MetricFieldsFragment>,
      context: Readonly<{ options: ChartBarOptions; whole: number }>,
    ): ChartSegment[] => {
      const { options, whole } = context;
      const segments: ChartSegment[] = [];

      // A loop rather than a map, and no helper, keeps the call stack shallow.
      for (const part of listParts(node, metric)) {
        const value = findMetricValue(part.values, metric.slug)?.value ?? null;
        const amount = value ?? 0;

        segments.push({
          color: options.colors?.get(part.id),
          id: part.id,
          isExpandable: part.children !== undefined && part.children.length > 0,
          label: part.label,
          share: whole === 0 ? "" : formatShare(amount / whole),
          text: options.format(metric, value),
          value: amount,
        });
      }

      return segments;
    },
    [findMetricValue, formatShare, listParts],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { formatShare, listParts, toSegments };
}
