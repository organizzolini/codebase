import { useMemo } from "react";

import { FULL_PERCENT } from "../../../components/calendar-display/calendar-totals/calendar-totals.constants";
import { useMetricFormat } from "../use-metric-format/use-metric-format";

import type {
  MetricDescriptor,
  MetricGroup,
  MetricNode,
  MetricValue,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { TotalsCardEntry } from "../../../components/calendar-display/calendar-totals/calendar-totals.types";
import type { UseTotalsResult } from "./use-totals.types";

// 🧩 Hook

/**
 * The readings the Totals layout draws: a group's color, value and share of the whole, and a card for each total.
 */
export function useTotals(): UseTotalsResult {
  // 🪝 Hooks
  const { findMetricValue } = useMetricFormat();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const findGroupColor = (
      node: MetricNode,
      colors: ReadonlyMap<string, string> | undefined,
    ): string | undefined => {
      if (colors === undefined) {
        return undefined;
      }

      const chain = [node.group, ...node.ancestors.toReversed()];

      for (const group of chain) {
        const color = group.key === null ? undefined : colors.get(group.key);

        if (color !== undefined) {
          return color;
        }
      }

      return undefined;
    };
    const findGroupValue = (
      group: MetricGroup,
      metric: string,
    ): null | number => findMetricValue(group.values, metric)?.value ?? null;
    const getSharePercent = (
      value: null | number,
      total: null | number,
    ): null | number => {
      if (value === null || total === null || total <= 0) {
        return null;
      }

      return Math.min(
        FULL_PERCENT,
        Math.max(0, (value / total) * FULL_PERCENT),
      );
    };
    const toTotalsCards = (
      totals: readonly MetricValue[],
      bySlug: ReadonlyMap<string, MetricDescriptor>,
    ): TotalsCardEntry[] => {
      const cards: TotalsCardEntry[] = [];

      for (const total of totals) {
        const metric = bySlug.get(total.metric);

        if (metric !== undefined) {
          cards.push({ metric, total });
        }
      }

      return cards;
    };

    return {
      findGroupColor,
      findGroupValue,
      getSharePercent,
      toTotalsCards,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
