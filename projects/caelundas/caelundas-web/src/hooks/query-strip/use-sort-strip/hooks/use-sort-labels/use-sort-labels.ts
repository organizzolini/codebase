import { createElement } from "react";

import { parseMetrics } from "../../../../../components/layouts/metrics/metrics.utilities";
import {
  DEFAULT_SORT_LABEL,
  SORT_OPTIONS,
} from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.constants";
import { toUrlKey } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.utilities";
import { TagIcon } from "../../../../../components/tags/tag-icon/tag-icon";

import type { UrlSort } from "../../../../../components/calendar/events-calendar/calendar-search.schemas";
import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  EventSortLevelInput,
  MetricFieldsFragment,
} from "../../../../../graphql/generated/operations";
import type { UseSortLabelsResult } from "./use-sort-labels.types";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Gives how a sort's chip reads: its name, its icon, and the whole name of a tag sort.
 */
export function useSortLabels(): UseSortLabelsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    getSortChipIcon,
    getSortIcon,
    labelSort,
    labelSortChip,
    listSortNames,
    pathSort,
  };
}

// 🔏 Private Functions

/**
 * The metric a metric sort orders by, or nothing when the catalog lacks it.
 */
function findSortMetric(
  sort: EventSortLevelInput,
  bySlug: ReadonlyMap<string, MetricFieldsFragment>,
): MetricFieldsFragment | undefined {
  const slug = parseMetrics(sort.metric)?.[0];

  return slug === undefined ? undefined : bySlug.get(slug);
}

/**
 * The symbol that leads a sort's chip: a metric's own icon, else the sort's.
 */
function getSortChipIcon(
  sort: EventSortLevelInput,
  fields: readonly EventGroupField[],
  bySlug: ReadonlyMap<string, MetricFieldsFragment>,
): ReactNode {
  if (toUrlKey(sort) !== "metric") {
    return getSortIcon(sort, fields);
  }

  const metric = findSortMetric(sort, bySlug);

  return metric === undefined
    ? undefined
    : createElement(TagIcon, { name: metric.icon });
}

/**
 * The symbol that leads a sort's chip: its key's icon, or for a tag its row's symbol in the list.
 */
function getSortIcon(
  sort: EventSortLevelInput,
  fields: readonly EventGroupField[],
): ReactNode {
  if (toUrlKey(sort) !== "tag") {
    const option = SORT_OPTIONS.find(
      (candidate) => candidate.key === toUrlKey(sort),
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
}

/**
 * The name of a sort option, or the key itself when it is not one.
 */
function labelKey(key: undefined | UrlSort["key"]): string {
  return SORT_OPTIONS.find((option) => option.key === key)?.label ?? key ?? "";
}

/**
 * The name a sort's chip shows: its key's, or for a tag its root's, then the tag when it is not the root's own.
 */
function labelSort(
  sort: EventSortLevelInput,
  fields: readonly EventGroupField[],
): string {
  const key = toUrlKey(sort);

  if (key !== "tag") {
    return labelKey(key);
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

  return sort.tag ?? key;
}

/**
 * The name a sort's chip shows: a metric's label, else the sort's.
 */
function labelSortChip(
  sort: EventSortLevelInput,
  fields: readonly EventGroupField[],
  bySlug: ReadonlyMap<string, MetricFieldsFragment>,
): string {
  if (toUrlKey(sort) !== "metric") {
    return labelSort(sort, fields);
  }

  return findSortMetric(sort, bySlug)?.name ?? "Metric";
}

/**
 * The names the sorts' chips show, in order; the default sort's is its own.
 */
function listSortNames(
  sorts: readonly EventSortLevelInput[],
  isDefault: boolean,
  context: Readonly<{
    bySlug: ReadonlyMap<string, MetricFieldsFragment>;
    fields: readonly EventGroupField[];
  }>,
): string[] {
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
}

/**
 * The whole name of a tag sort, for its tooltip: its root, then the tag; none for any other sort or a root's own.
 */
function pathSort(
  sort: EventSortLevelInput,
  fields: readonly EventGroupField[],
): string | undefined {
  for (const field of toUrlKey(sort) === "tag" ? fields : []) {
    const node = field.nodes.find((candidate) => candidate.id === sort.tag);

    if (node !== undefined) {
      return `${field.label} › ${node.name}`;
    }
  }

  return undefined;
}
