import { useMemo } from "react";

import type {
  MetricGroup,
  MetricNode,
  MetricTreeIds,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { UseMetricGroupsResult } from "./use-metric-groups.types";

// 🧩 Hook

/**
 * Describes the metric groups' ids and flattens the tree to the rows it shows.
 */
export function useMetricGroups(): UseMetricGroupsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The sorted ids of every group, each one's level, and the first path: what the table's shared state is told.
     */
    const describeMetricGroups = (
      groups: readonly MetricGroup[],
    ): MetricTreeIds => {
      const entries: { id: string; level: number }[] = [];
      const firstPath: string[] = [];
      const pending = [...groups];

      for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
        // A preview child is data of its parent, never a group of the table.
        if (node.isPreview !== true) {
          entries.push({ id: node.id, level: node.level });
          pending.push(...(node.children ?? []));
        }
      }

      for (
        let node = groups[0];
        node !== undefined && node.isPreview !== true;
        node = node.children?.[0]
      ) {
        firstPath.push(node.id);
      }

      const sorted = entries.toSorted((left, right) =>
        left.id < right.id ? -1 : left.id > right.id ? 1 : 0,
      );

      return {
        firstPath,
        groupIds: sorted.map((entry) => entry.id),
        groupLevels: sorted.map((entry) => entry.level),
      };
    };
    /**
     * The groups the tree shows with some open: each open group gives way to its subgroups, and the rest show themselves, in order.
     */
    const flattenMetricGroups = (
      groups: readonly MetricGroup[],
      expanded: ReadonlySet<string>,
    ): MetricNode[] => {
      const nodes: MetricNode[] = [];
      const pending: {
        ancestors: readonly MetricGroup[];
        group: MetricGroup;
      }[] = groups.map((group) => ({ ancestors: [], group })).toReversed();

      for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
        const { ancestors, group } = item;
        const children = group.children ?? [];

        if (children.length > 0 && expanded.has(group.id)) {
          const next = [...ancestors, group];

          pending.push(
            ...children
              .map((child) => ({ ancestors: next, group: child }))
              .toReversed(),
          );
        } else {
          nodes.push({ ancestors, group, isExpandable: children.length > 0 });
        }
      }

      return nodes;
    };

    return { describeMetricGroups, flattenMetricGroups };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
