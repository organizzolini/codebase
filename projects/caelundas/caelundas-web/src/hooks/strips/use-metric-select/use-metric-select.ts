import { useMemo } from "react";

import { parseMetrics } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.utilities";

import type { UseMetricSelectResult } from "./use-metric-select.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Lists the picked metrics and what to tick in the list.
 */
export function useMetricSelect(): UseMetricSelectResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** What to tick: the metrics and each branch they fill. */
    const toMetricValue = (
      metrics: readonly string[],
      branches: readonly CascaderNode[],
    ): string[] => {
      const value = [...metrics];

      for (const branch of branches) {
        const children = branch.children ?? [];

        if (
          children.length > 0 &&
          children.every((child) => metrics.includes(child.value))
        ) {
          value.push(branch.value);
        }
      }

      return value;
    };
    /** The metrics after a list click: ticked ones keep their place. */
    const toMetricList = (
      next: readonly string[],
      previous: readonly string[],
    ): string[] => {
      const ticked = parseMetrics(next) ?? [];
      const kept = previous.filter((metric) => ticked.includes(metric));
      const added = ticked.filter((metric) => !previous.includes(metric));
      const metrics = [...kept, ...added];

      return metrics.length === 0 ? [...previous] : metrics;
    };

    return { toMetricList, toMetricValue };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
