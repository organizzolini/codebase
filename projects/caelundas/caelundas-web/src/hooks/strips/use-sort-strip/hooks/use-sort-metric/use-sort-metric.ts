import { useMemo } from "react";

import { parseMetrics } from "../../../../../components/calendar-display/calendar-metrics/calendar-metrics.utilities";
import { SORT_OPTIONS } from "../../../../../components/calendar-query/calendar-sort-strip/calendar-sort-strip.constants";

import type { MetricDescriptor } from "../../../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type {
  UseSortMetricDependencies,
  UseSortMetricResult,
} from "./use-sort-metric.types";

// 🧩 Hook

/**
 * Holds replaceSortAt, pathSort, labelSort, findSortMetric.
 */
export function useSortMetric(
  dependencies: Readonly<UseSortMetricDependencies>,
): UseSortMetricResult {
  // 🪝 Hooks
  const { parseSortToken, toSortToken } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The sorts after the one at an index is replaced. */
    const replaceSortAt = (
      sorts: readonly GroupSort[],
      index: number,
      picked: string,
    ): GroupSort[] => {
      const replacement = parseSortToken(picked);

      if (replacement === undefined) {
        return [...sorts];
      }

      const next: GroupSort[] = [];

      // A loop rather than a callback keeps the call stacks shallow.
      for (const [position, sort] of sorts.entries()) {
        if (position === index) {
          next.push({ ...replacement, direction: sort.direction });
        } else if (toSortToken(sort) !== picked) {
          next.push(sort);
        }
      }

      return next;
    };
    /** The whole name of a tag sort. */
    const pathSort = (
      sort: GroupSort,
      fields: readonly EventGroupField[],
    ): string | undefined => {
      for (const field of sort.key === "tag" ? fields : []) {
        const node = field.nodes.find((candidate) => candidate.id === sort.tag);

        if (node !== undefined) {
          return `${field.label} › ${node.name}`;
        }
      }

      return undefined;
    };
    /** The name a sort's chip shows: its key's, or its tag's. */
    const labelSort = (
      sort: GroupSort,
      fields: readonly EventGroupField[],
    ): string => {
      if (sort.key !== "tag") {
        return (
          SORT_OPTIONS.find((option) => option.key === sort.key)?.label ??
          sort.key
        );
      }

      for (const field of fields) {
        if (field.id === sort.tag) {
          return field.label;
        }

        const node = field.nodes.find((candidate) => candidate.id === sort.tag);

        if (node !== undefined) {
          return node.name;
        }
      }

      return sort.tag ?? sort.key;
    };
    /** The metric a metric sort orders by, if the catalog has it. */
    const findSortMetric = (
      sort: GroupSort,
      bySlug: ReadonlyMap<string, MetricDescriptor>,
    ): MetricDescriptor | undefined => {
      const slug = parseMetrics(sort.metric)?.[0];

      return slug === undefined ? undefined : bySlug.get(slug);
    };

    return { findSortMetric, labelSort, pathSort, replaceSortAt };
  }, [parseSortToken, toSortToken]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
