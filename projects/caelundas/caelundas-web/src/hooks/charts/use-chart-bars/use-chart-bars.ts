import { useMemo } from "react";

import { PERCENT_SCALE } from "../../../components/calendar-display/calendar-charts/calendar-charts.constants";
import { useMetricChange } from "../../metrics/use-metric-change/use-metric-change";
import { useMetricFormat } from "../../metrics/use-metric-format/use-metric-format";

import type {
  ChartBar,
  ChartBarOptions,
  ChartSegment,
} from "../../../components/calendar-display/calendar-charts/calendar-charts.types";
import type {
  MetricDescriptor,
  MetricGroup,
  MetricNode,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { UseChartBarsResult } from "./use-chart-bars.types";

// 🧩 Hook

/**
 * Draws the bars of a metric's chart, stacked by subgroups where the metric adds up.
 */
export function useChartBars(): UseChartBarsResult {
  // 🪝 Hooks
  const { formatMetricChange } = useMetricChange();
  const { findMetricValue } = useMetricFormat();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * A ratio as a whole percent, such as `40%`.
     */
    const formatShare = (ratio: number): string => {
      return `${String(Math.round(ratio * PERCENT_SCALE))}%`;
    };
    /**
     * The whole the shares are taken of: the sum of the groups' values where the metric adds up, else none.
     */
    const findWhole = (
      rows: readonly MetricNode[],
      metric: Readonly<MetricDescriptor>,
    ): number => {
      let sum = 0;

      for (const { group } of rows) {
        sum += readGroupValue(group, metric.slug).value ?? 0;
      }

      return metric.additive ? sum : 0;
    };
    /**
     * What a group's bar is drawn from: its subgroups for a metric that adds up, else the group whole.
     */
    const listParts = (
      node: MetricNode,
      metric: Readonly<MetricDescriptor>,
    ): readonly MetricGroup[] => {
      const children = node.group.children ?? [];

      return children.length > 0 && metric.additive ? children : [node.group];
    };
    /**
     * A group's number for a metric, and the previous period's.
     */
    const readGroupValue = (
      group: MetricGroup,
      slug: string,
    ): { previous: null | number; value: null | number } => {
      const found = findMetricValue(group.values, slug);

      return { previous: found?.previous ?? null, value: found?.value ?? null };
    };
    /**
     * The pieces a group's bar is drawn from, each in its color with its share of every bar shown.
     */
    const toSegments = (
      node: MetricNode,
      metric: Readonly<MetricDescriptor>,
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
    };
    /**
     * The bars of one metric's chart, a bar for each group shown, stacked by subgroups where the metric adds up.
     */
    const buildChartBars = (
      rows: readonly MetricNode[],
      metric: Readonly<MetricDescriptor>,
      options: Readonly<ChartBarOptions>,
    ): ChartBar[] => {
      const whole = findWhole(rows, metric);

      const bars: ChartBar[] = [];

      for (const node of rows) {
        const { value, ...found } = readGroupValue(node.group, metric.slug);
        const previous = options.compare ? found.previous : null;
        const text = options.format(metric, value);

        bars.push({
          ariaLabel: `${node.group.label}: ${text}`,
          change:
            previous === null
              ? undefined
              : formatMetricChange(metric, value, previous),
          color: options.colors?.get(node.group.id),
          id: node.group.id,
          isExpandable: node.isExpandable,
          label: node.group.label,
          previous,
          previousText:
            previous === null ? "" : options.format(metric, previous),
          segments: toSegments(node, metric, { options, whole }),
          target: node.isExpandable ? node.group.id : node.ancestors.at(-1)?.id,
          text,
        });
      }

      return bars;
    };

    return { buildChartBars };
  }, [formatMetricChange, findMetricValue]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
