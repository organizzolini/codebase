import { useCallback } from "react";

import { PERCENT_SCALE } from "../../../../components/layout-database-charts/layout-database-charts.constants";

import type { MetricFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type {
  MetricGroup,
  MetricNode,
} from "../../../../../../../calendar-frame/events-api.types";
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
  const { findMetricValue, formatMetricChange } = input;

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

  // A bar's height, none being zero, and its share of the whole as a percent such as `40%`.
  const measureValue = useCallback(
    (
      value: null | number,
      whole: number,
    ): Pick<ChartBar, "share" | "value"> => {
      const amount = value ?? 0;
      const percent = Math.round((amount / whole) * PERCENT_SCALE);

      return {
        share: whole === 0 ? "" : `${String(percent)}%`,
        value: amount,
      };
    },
    [],
  );

  // The bars of one metric's chart, a bar for each group shown.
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
          pending: node.group.pending !== undefined,
          previous,
          previousText:
            previous === null ? "" : options.format(metric, previous),
          target: node.isExpandable ? node.group.id : node.ancestors.at(-1)?.id,
          text,
          ...measureValue(value, whole),
        });
      }

      return bars;
    },
    [findWhole, formatMetricChange, measureValue, readGroupValue],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildChartBars, findWhole, readGroupValue };
}
