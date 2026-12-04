import { createElement, useMemo } from "react";

import {
  DEFAULT_SORT_LABEL,
  SORT_OPTIONS,
  TAG_SORT_PARENT,
} from "../../../../../components/calendar-query/calendar-sort-strip/calendar-sort-strip.constants";
import { TagIcon } from "../../../../../components/calendar-query/tag-icon/tag-icon";

import type { MetricDescriptor } from "../../../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type {
  UseSortIconDependencies,
  UseSortIconResult,
} from "./use-sort-icon.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Holds labelSortChip, listSortNames, isSortChoice, getSortIcon.
 */
export function useSortIcon(
  dependencies: Readonly<UseSortIconDependencies>,
): UseSortIconResult {
  // 🪝 Hooks
  const { findSortMetric, isOfferedRow, labelSort } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The name a sort's chip shows: a metric's label, else the sort's.
     */
    const labelSortChip = (
      sort: GroupSort,
      fields: readonly EventGroupField[],
      bySlug: ReadonlyMap<string, MetricDescriptor>,
    ): string => {
      if (sort.key !== "metric") {
        return labelSort(sort, fields);
      }

      return findSortMetric(sort, bySlug)?.name ?? "Metric";
    };
    /** The names the sorts' chips show, in order. */
    const listSortNames = (
      sorts: readonly GroupSort[],
      isDefault: boolean,
      context: Readonly<{
        bySlug: ReadonlyMap<string, MetricDescriptor>;
        fields: readonly EventGroupField[];
      }>,
    ): string[] => {
      const names: string[] = [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const sort of sorts) {
        names.push(
          isDefault
            ? DEFAULT_SORT_LABEL
            : labelSortChip(sort, context.fields, context.bySlug),
        );
      }

      return names;
    };
    /** Whether a row ticks as a sort: not the Tag row. */
    const isSortChoice = (node: Readonly<CascaderNode>): boolean => {
      return node.value !== TAG_SORT_PARENT && isOfferedRow(node);
    };
    /** The symbol leading a sort's chip: its key's, or its tag row's. */
    const getSortIcon = (
      sort: GroupSort,
      fields: readonly EventGroupField[],
    ): ReactNode => {
      if (sort.key !== "tag") {
        const option = SORT_OPTIONS.find(
          (candidate) => candidate.key === sort.key,
        );

        return option === undefined
          ? undefined
          : createElement(TagIcon, { name: option.icon });
      }

      for (const field of fields) {
        if (field.id === sort.tag) {
          return field.icon;
        }

        const node = field.nodes.find((candidate) => candidate.id === sort.tag);

        if (node !== undefined) {
          return node.icon;
        }
      }

      return undefined;
    };

    return { getSortIcon, isSortChoice, labelSortChip, listSortNames };
  }, [labelSort, findSortMetric, isOfferedRow]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
