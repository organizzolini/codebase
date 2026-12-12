import { createElement } from "react";

import { TagIcon } from "../../../../../components/events/tag-icon/tag-icon";
import { parseMetrics } from "../../../../../components/layouts/layout-database-metrics/layout-database-metrics.utilities";
import {
  DEFAULT_SORT_LABEL,
  SORT_OPTIONS,
} from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.constants";

import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  QuerySortKey,
  QuerySortLevel,
} from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { MetricFieldsFragment } from "../../../../../graphql/generated/operations";
import type { UseSortLabelsResult } from "./use-sort-labels.types";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Gives how a sort's facet reads: its name, its icon, and the whole name of a tag sort.
 */
export function useSortLabels(): UseSortLabelsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    getSortFacetIcon,
    getSortIcon,
    labelSort,
    labelSortFacet,
    listSortNames,
    pathSort,
  };
}

// 🔏 Private Functions

/**
 * The metric a metric sort orders by, or nothing when the catalog lacks it.
 */
function findSortMetric(
  sort: QuerySortLevel,
  bySlug: ReadonlyMap<string, MetricFieldsFragment>,
): MetricFieldsFragment | undefined {
  const slug = parseMetrics(sort.metric)?.[0];

  return slug === undefined ? undefined : bySlug.get(slug);
}

/**
 * The symbol that leads a sort's facet: a metric's own icon, else the sort's.
 */
function getSortFacetIcon(
  sort: QuerySortLevel,
  fields: readonly EventGroupField[],
  bySlug: ReadonlyMap<string, MetricFieldsFragment>,
): ReactNode {
  if (sort.sortKey !== "METRIC") {
    return getSortIcon(sort, fields);
  }

  const metric = findSortMetric(sort, bySlug);

  return metric === undefined
    ? undefined
    : createElement(TagIcon, { name: metric.icon });
}

/**
 * The symbol that leads a sort's facet: its key's icon, or for a tag its row's symbol in the list.
 */
function getSortIcon(
  sort: QuerySortLevel,
  fields: readonly EventGroupField[],
): ReactNode {
  if (sort.sortKey !== "TAG") {
    const option = SORT_OPTIONS.find(
      (candidate) => candidate.key === sort.sortKey,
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
function labelKey(key: null | QuerySortKey | undefined): string {
  return (
    SORT_OPTIONS.find((option) => option.key === key)?.label ??
    key?.toLowerCase() ??
    ""
  );
}

/**
 * The name a sort's facet shows: its key's, or for a tag its root's, then the tag when it is not the root's own.
 */
function labelSort(
  sort: QuerySortLevel,
  fields: readonly EventGroupField[],
): string {
  const key = sort.sortKey;

  if (key !== "TAG") {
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

  return sort.tag ?? labelKey(key);
}

/**
 * The name a sort's facet shows: a metric's label, else the sort's.
 */
function labelSortFacet(
  sort: QuerySortLevel,
  fields: readonly EventGroupField[],
  bySlug: ReadonlyMap<string, MetricFieldsFragment>,
): string {
  if (sort.sortKey !== "METRIC") {
    return labelSort(sort, fields);
  }

  return findSortMetric(sort, bySlug)?.name ?? "Metric";
}

/**
 * The names the sorts' facets show, in order; the default sort's is its own.
 */
function listSortNames(
  sorts: readonly QuerySortLevel[],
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
        : labelSortFacet(sort, context.fields, context.bySlug),
    );
  }

  return names;
}

/**
 * The whole name of a tag sort, for its tooltip: its root, then the tag; none for any other sort or a root's own.
 */
function pathSort(
  sort: QuerySortLevel,
  fields: readonly EventGroupField[],
): string | undefined {
  for (const field of sort.sortKey === "TAG" ? fields : []) {
    const node = field.nodes.find((candidate) => candidate.id === sort.tag);

    if (node !== undefined) {
      return `${field.label} › ${node.name}`;
    }
  }

  return undefined;
}
