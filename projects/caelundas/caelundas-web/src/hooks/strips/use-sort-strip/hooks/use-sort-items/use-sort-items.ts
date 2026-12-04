import { createElement, useMemo } from "react";

import {
  METRIC_SORT_PREFIX,
  SORT_OPTIONS,
  TAG_SORT_PREFIX,
} from "../../../../../components/calendar-query/calendar-sort-strip/calendar-sort-strip.constants";
import { TagIcon } from "../../../../../components/calendar-query/tag-icon/tag-icon";

import type { MetricDescriptor } from "../../../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type {
  UseSortItemsDependencies,
  UseSortItemsResult,
} from "./use-sort-items.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Holds getSortChipIcon, flipSortAt, createKeyItems, createMetricSortItems, prefixTagItem.
 */
export function useSortItems(
  dependencies: Readonly<UseSortItemsDependencies>,
): UseSortItemsResult {
  // 🪝 Hooks
  const { findSortMetric, getSortIcon } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The symbol that leads a sort's chip: a metric's own icon. */
    const getSortChipIcon = (
      sort: GroupSort,
      fields: readonly EventGroupField[],
      bySlug: ReadonlyMap<string, MetricDescriptor>,
    ): ReactNode => {
      if (sort.key !== "metric") {
        return getSortIcon(sort, fields);
      }

      const metric = findSortMetric(sort, bySlug);

      return metric === undefined
        ? undefined
        : createElement(TagIcon, { name: metric.icon });
    };
    /** The same sorts with the one at an index turned round. */
    const flipSortAt = (
      sorts: readonly GroupSort[],
      index: number,
    ): GroupSort[] => {
      return sorts.map((sort, position) =>
        position === index
          ? { ...sort, direction: sort.direction === "asc" ? "desc" : "asc" }
          : sort,
      );
    };
    /**
     * The keys groups are ordered by, all or those offered.
     */
    const createKeyItems = (
      keysOffered?: readonly string[],
    ): CascaderNode[] => {
      return SORT_OPTIONS.filter(
        (option) =>
          keysOffered === undefined || keysOffered.includes(option.key),
      ).map((option) => ({
        description: option.description,
        icon: createElement(TagIcon, { name: option.icon }),
        keywords: [option.label],
        label: option.label,
        value: option.key,
      }));
    };
    /** The choices the metric layouts offer, with the tag order. */
    const createMetricSortItems = (
      slugs: readonly string[],
      bySlug: ReadonlyMap<string, MetricDescriptor>,
    ): CascaderNode[] => {
      const items = createKeyItems(["order", "name"]);

      for (const slug of slugs) {
        const metric = bySlug.get(slug);

        if (metric !== undefined) {
          items.push({
            description: `By each group's ${metric.name.toLowerCase()}.`,
            icon: createElement(TagIcon, { name: metric.icon }),
            keywords: [metric.name],
            label: metric.name,
            value: `${METRIC_SORT_PREFIX}${slug}`,
          });
        }
      }

      return items;
    };
    /** A tag row and the rows beneath it. */
    const prefixTagItem = (item: CascaderNode): CascaderNode => {
      return {
        ...item,
        ...(item.children === undefined
          ? {}
          : { children: item.children.map((child) => prefixTagItem(child)) }),
        value: `${TAG_SORT_PREFIX}${item.value}`,
      };
    };

    return {
      createKeyItems,
      createMetricSortItems,
      flipSortAt,
      getSortChipIcon,
      prefixTagItem,
    };
  }, [getSortIcon, findSortMetric]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
