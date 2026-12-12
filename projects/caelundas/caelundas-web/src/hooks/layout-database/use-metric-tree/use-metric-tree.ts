import { useCallback } from "react";

import { NO_RANK } from "../../../components/layouts/layout-database-metrics/components/calendar-metrics-tree/calendar-metrics-tree.constants";
import { METRIC_SLUG_PATTERN } from "../../../components/layouts/layout-database-metrics/layout-database-metrics.constants";
import { SORT_SIGNS } from "../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.constants";
import { useEventGroupOrder } from "../../group-strip/use-event-group-order/use-event-group-order";
import { useMetricValues } from "../use-metric-values/use-metric-values";

import type {
  MetricGroup,
  MetricNode,
  MetricTreeIds,
} from "../../../components/layouts/layout-database-metrics/layout-database-metrics.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { UseMetricValuesResult } from "../use-metric-values/use-metric-values.types";
import type { UseMetricTreeResult } from "./use-metric-tree.types";

// 🧩 Hook

/**
 * Gives the metric tree functions.
 */
export function useMetricTree(): UseMetricTreeResult {
  // 🪝 Hooks
  const { compareNatural } = useEventGroupOrder();
  const { findMetricValue } = useMetricValues();

  // 🏗 Setup

  // 💪 Handlers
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

      const compare = (left: MetricGroup, right: MetricGroup): number => {
        for (const sort of sorts) {
          const result = compareMetricGroups(sort, [left, right], {
            compareNatural,
            findMetricValue,
          });

          if (result !== 0) {
            return result;
          }
        }

        return 0;
      };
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
    [compareNatural, findMetricValue],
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

// 🔏 Private Functions

/**
 * How two groups order under one sort: by tag rank, name, or a metric's value, a missing one counting as zero.
 */
function compareMetricGroups(
  sort: QuerySortLevel,
  pair: readonly [MetricGroup, MetricGroup],
  reads: {
    compareNatural: (left: string, right: string) => number;
    findMetricValue: UseMetricValuesResult["findMetricValue"];
  },
): number {
  const [left, right] = pair;
  const sign = SORT_SIGNS[sort.sortDirection ?? "ASC"];
  const metric = getSortMetric(sort);

  if (metric !== undefined) {
    return (
      sign *
      (readValue(left, metric, reads.findMetricValue) -
        readValue(right, metric, reads.findMetricValue))
    );
  }

  if (sort.sortKey === "NAME") {
    return sign * reads.compareNatural(left.label, right.label);
  }

  return (
    sign * reads.compareNatural(left.rank ?? NO_RANK, right.rank ?? NO_RANK)
  );
}

/**
 * The sorted ids of every group, each one's level, and the first path: what the table's shared state is told.
 */
function describeMetricGroups(groups: readonly MetricGroup[]): MetricTreeIds {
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
}

/**
 * The groups the tree shows with some open: each open group gives way to its subgroups, and the rest show themselves, in order.
 */
function flattenMetricGroups(
  groups: readonly MetricGroup[],
  expanded: ReadonlySet<string>,
): MetricNode[] {
  const nodes: MetricNode[] = [];
  const pending: { ancestors: readonly MetricGroup[]; group: MetricGroup }[] =
    groups.map((group) => ({ ancestors: [], group })).toReversed();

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
}

/**
 * The metric a sort measures: its own, or the event count or first start; none for a name or order.
 */
function getSortMetric(sort: QuerySortLevel): string | undefined {
  if (sort.sortKey === "COUNT") {
    return "events";
  }

  if (sort.sortKey === "START") {
    return "first-start";
  }

  if (sort.sortKey === "DURATION") {
    return "duration";
  }

  if (
    sort.sortKey !== "METRIC" ||
    sort.metric === undefined ||
    sort.metric === null
  ) {
    return undefined;
  }

  return METRIC_SLUG_PATTERN.test(sort.metric) ? sort.metric : undefined;
}

/**
 * A group's number for a metric, zero when it has none.
 */
function readValue(
  group: MetricGroup,
  metric: string,
  find: UseMetricValuesResult["findMetricValue"],
): number {
  return find(group.values, metric)?.value ?? 0;
}
