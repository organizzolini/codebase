import { useCallback } from "react";

import type { MetricFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type {
  MetricGroup,
  MetricNode,
} from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type {
  ChartBar,
  ChartBarOptions,
} from "../../../../components/layout-database-charts/layout-database-charts.types";
import type {
  UseChartBarsInput,
  UseChartBarsResult,
} from "./use-chart-bars.types";

// 🧩 Hook

/**
 * Builds the bars of one metric's chart, and the whole their shares are taken of.
 */
export function useChartBars(
  input: Readonly<UseChartBarsInput>,
): UseChartBarsResult {
  // 🪝 Hooks
  const { findMetricValue, formatMetricChange, toSegments } = input;

  // 🏗 Setup
  // A group's number for a metric, and the previous period's.
  const readGroupValue = useCallback(
    (
      group: MetricGroup,
      slug: string,
    ): { previous: null | number; value: null | number } => {
      const found = findMetricValue(group.values, slug);

      return { previous: found?.previous ?? null, value: found?.value ?? null };
    },
    [findMetricValue],
  );

  // The whole the shares are taken of: the sum of the groups' values where the metric adds up, else none.
  const findWhole = useCallback(
    (
      rows: readonly MetricNode[],
      metric: Readonly<MetricFieldsFragment>,
    ): number => {
      let sum = 0;

      for (const { group } of rows) {
        sum += readGroupValue(group, metric.slug).value ?? 0;
      }

      return metric.additive ? sum : 0;
    },
    [readGroupValue],
  );

  // The bars of one metric's chart, a bar for each group shown, stacked by subgroups where the metric adds up.
  const buildChartBars = useCallback(
    (
      rows: readonly MetricNode[],
      metric: Readonly<MetricFieldsFragment>,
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
    },
    [findWhole, formatMetricChange, readGroupValue, toSegments],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildChartBars, findWhole, readGroupValue };
}
