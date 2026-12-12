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
 * Gives the metric tree functions.
 */
export function useMetricTree(): UseMetricTreeResult {
  // 🪝 Hooks
  const { compareNatural } = useEventGroupOrder();
  const { findMetricValue } = useMetricValues();
  const { createGroupComparer, getSortMetric } = useMetricCompare({
    compareNatural,
    findMetricValue,
  });

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The sorted ids of every group, each one's level, and the first path: what the table's shared state is told.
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
   * The groups the tree shows with some open: each open group gives way to its subgroups, and the rest show themselves, in order.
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
   * The tree with every level ordered by the sorts, the first sort first; the same tree when there are none.
   */
  const sortMetricGroups = useCallback(
    (
      groups: readonly MetricGroup[],
      sorts: readonly QuerySortLevel[] | undefined,
    ): readonly MetricGroup[] => {
      if (sorts === undefined || sorts.length === 0) {
        return groups;
      }

      const compare = createGroupComparer(sorts);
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
    [createGroupComparer],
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
