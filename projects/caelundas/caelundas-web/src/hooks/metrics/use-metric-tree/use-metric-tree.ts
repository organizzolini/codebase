import { useCallback } from "react";

import { useEventGroupOrder } from "../../group-strip/use-event-group-order/use-event-group-order";
import { useMetricValues } from "../use-metric-values/use-metric-values";

import { useMetricCompare } from "./hooks/use-metric-compare/use-metric-compare";

import type { MetricTreeIds } from "../../../components/layouts/layout-database-metrics/layout-database-metrics.types";
import type {
  MetricGroup,
  MetricNode,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { UseMetricTreeResult } from "./use-metric-tree.types";

// 🧩 Hook

/**
 * Describes, flattens and sorts the metric groups tree, and finds the metric a sort measures.
 */
export function useMetricTree(): UseMetricTreeResult {
  // 🪝 Hooks
  const { compareNatural } = useEventGroupOrder();
  const { findMetricValue } = useMetricValues();
  const { createGroupCompare, getSortMetric } = useMetricCompare({
    compareNatural,
    findMetricValue,
  });

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Sorted group ids, their levels, and the first path, for shared state.
   */
  const describeMetricGroups = useCallback(
    (groups: readonly MetricGroup[]): MetricTreeIds => {
      const entries: { id: string; level: number }[] = [];
      const firstPath: string[] = [];
      const pending = [...groups];

      for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
        // A preview child is data of its parent, never a group of the table.
        if (!node.isPreview) {
          entries.push({ id: node.id, level: node.level });
          pending.push(...(node.children ?? []));
        }
      }

      for (
        let node = groups[0];
        node !== undefined && !node.isPreview;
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
    },
    [],
  );

  /**
   * Flattens the tree: open groups give way to subgroups, in order.
   */
  const flattenMetricGroups = useCallback(
    (
      groups: readonly MetricGroup[],
      expanded: ReadonlySet<string>,
    ): MetricNode[] => {
      const nodes: MetricNode[] = [];
      // A stack, popped from the end, so the groups go on it last first.
      const pending = groups
        .map((group) => ({ ancestors: [] as readonly MetricGroup[], group }))
        .toReversed();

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
    },
    [],
  );

  /**
   * The tree with each level sorted, first sort first; unchanged with none.
   */
  const sortMetricGroups = useCallback(
    (
      groups: readonly MetricGroup[],
      sorts: readonly QuerySortLevel[] | undefined,
    ): readonly MetricGroup[] => {
      if (sorts === undefined || sorts.length === 0) {
        return groups;
      }

      const compare = createGroupCompare(sorts);
      const sorted = groups.map((group) => ({ ...group })).toSorted(compare);
      // A loop rather than recursion keeps the stack flat however deep it goes.
      const pending = [...sorted];

      for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
        if (node.children !== undefined) {
          node.children = node.children
            .map((child) => ({ ...child }))
            .toSorted(compare);
          pending.push(...node.children);
        }
      }

      return sorted;
    },
    [createGroupCompare],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    describeMetricGroups,
    flattenMetricGroups,
    getSortMetric,
    sortMetricGroups,
  };
}
