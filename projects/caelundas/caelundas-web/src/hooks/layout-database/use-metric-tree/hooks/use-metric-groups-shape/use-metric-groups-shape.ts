import { useCallback } from "react";

import type {
  MetricGroup,
  MetricNode,
} from "../../../../../components/layouts/layout-database-metrics/layout-database-metrics.types";
import type { UseMetricGroupsShapeResult } from "./use-metric-groups-shape.types";

// 🧩 Hook

/**
 * Gives the readers of the shape of a tree of metric groups.
 */
export function useMetricGroupsShape(): UseMetricGroupsShapeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The groups the tree shows with some open: each open group gives way to its subgroups, and the rest show themselves, in order.
   */
  const flattenMetricGroups = useCallback(
    (
      groups: readonly MetricGroup[],
      expanded: ReadonlySet<string>,
    ): MetricNode[] => {
      const nodes: MetricNode[] = [];
      const pending: {
        ancestors: readonly MetricGroup[];
        group: MetricGroup;
      }[] = [];

      for (const group of groups) {
        pending.push({ ancestors: [], group });
      }

      // The front is taken first, and an open group's subgroups go in ahead of the rest, which keeps the order.
      for (
        let item = pending.shift();
        item !== undefined;
        item = pending.shift()
      ) {
        const { ancestors, group } = item;
        const children = group.children ?? [];

        if (children.length > 0 && expanded.has(group.id)) {
          const next = [...ancestors, group];
          const inner: typeof pending = [];

          for (const child of children) {
            inner.push({ ancestors: next, group: child });
          }

          pending.unshift(...inner);
        } else {
          nodes.push({ ancestors, group, isExpandable: children.length > 0 });
        }
      }

      return nodes;
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { flattenMetricGroups };
}
