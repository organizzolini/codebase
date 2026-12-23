import { createElement, useCallback } from "react";

import { TagIcon } from "../../../../../../../calendar-page/components/index-calendar/components/tag-icon/tag-icon";
import { useMetricOptions } from "../../../../../../../layouts/components/layout-database-metrics/hooks/use-metric-options/use-metric-options";
import { parseMetrics } from "../../../../../../metric-slugs.utilities";
import { isMetricLayout } from "../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { useSelectStripScope } from "../../../../../select-strip/hooks/use-select-query/hooks/use-select-strip-scope/use-select-strip-scope";
import {
  METRIC_SORT_PREFIX,
  METRICS_PARENT,
  SORT_OPTIONS,
  TAG_SORT_PARENT,
  TAG_SORT_PREFIX,
} from "../../../../sort-strip.constants";

import { useSortParts } from "./hooks/use-sort-parts/use-sort-parts";

import type { MetricFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { UseFacetMenuResult } from "../../../../../../../layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-facet-menu/use-facet-menu.types";
import type { QueryFacetEllipsisCapabilities } from "../../../../../query-strip/components/query-facet/components/query-facet-ellipsis/hooks/use-query-facet-ellipsis/use-query-facet-ellipsis.types";
import type {
  QuerySortKey,
  QuerySortLevel,
} from "../../../../sort-strip.types";
import type { UseSortLevelsResult } from "./use-sort-levels.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives how the sort strip reads and writes its sorts: the choices a layout offers, each sort's facet, and the sorts a click leaves.
 */
export function useSortLevels(): UseSortLevelsResult {
  // 🪝 Hooks
  const { isOfferedRow, moveListItem } = useSortParts();
  const { resolveMetrics } = useMetricOptions();
  const { getSelectedColumnIds, restrictSortKeys } = useSelectStripScope();

  // 🏗 Setup

  // 💪 Handlers
  const createSortItems = useCallback<UseSortLevelsResult["createSortItems"]>(
    (tags, keysOffered) => toSortItems(tags, keysOffered),
    [],
  );
  const createLayoutSortItems = useCallback<
    UseSortLevelsResult["createLayoutSortItems"]
  >(
    (layout, context, catalog) => {
      if (isMetricLayout(layout)) {
        return nestMetrics(
          addMetricItems(
            createKeyItems(["ORDER", "NAME"]),
            resolveMetrics(catalog, layout, context.metrics),
            catalog.bySlug,
          ),
        );
      }

      if (layout !== "table") {
        return createSortItems(context.tags);
      }

      const selected = getSelectedColumnIds(context.columns);

      return createSortItems(context.tags, restrictSortKeys(selected));
    },
    [createSortItems, getSelectedColumnIds, resolveMetrics, restrictSortKeys],
  );
  const createSortFacetActions = useCallback<
    UseSortLevelsResult["createSortFacetActions"]
  >(
    (sorts, index, context) =>
      toSortFacetActions(sorts, index, { ...context, moveListItem }),
    [moveListItem],
  );
  const isSortChoice = useCallback<UseSortLevelsResult["isSortChoice"]>(
    (node) => node.value !== TAG_SORT_PARENT && isOfferedRow(node),
    [isOfferedRow],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    createKeyItems,
    createLayoutSortItems,
    createMetricSortItems,
    createSortFacetActions,
    createSortItems,
    flipSortAt,
    isSortChoice,
    replaceSortAt,
    toSorts,
    toSortValue,
  };
}

// 🔏 Private Functions

/**
 * Adds a row for each metric slug the catalog has, which orders the groups by its value.
 */
function addMetricItems(
  items: CascaderNode[],
  slugs: readonly string[],
  bySlug: ReadonlyMap<string, MetricFieldsFragment>,
): CascaderNode[] {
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
}

/**
 * The keys groups are ordered by, all or those offered.
 */
function createKeyItems(keysOffered?: readonly QuerySortKey[]): CascaderNode[] {
  const items: CascaderNode[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const option of SORT_OPTIONS) {
    if (keysOffered === undefined || keysOffered.includes(option.key)) {
      items.push({
        description: option.description,
        icon: createElement(TagIcon, { name: option.icon }),
        keywords: [option.label],
        label: option.label,
        value: option.key,
      });
    }
  }

  return items;
}

/**
 * The choices the metric layouts offer: the tag order, then the name and each metric measured beneath Metrics.
 */
function createMetricSortItems(
  slugs: readonly string[],
  bySlug: ReadonlyMap<string, MetricFieldsFragment>,
): CascaderNode[] {
  return nestMetrics(
    addMetricItems(createKeyItems(["ORDER", "NAME"]), slugs, bySlug),
  );
}

/**
 * The same sorts with the one at an index turned the other way round.
 */
function flipSortAt(
  sorts: readonly QuerySortLevel[],
  index: number,
): QuerySortLevel[] {
  return sorts.map((sort, position) =>
    position === index
      ? {
          ...sort,
          sortDirection:
            (sort.sortDirection ?? "ASC") === "ASC" ? "DESC" : "ASC",
        }
      : sort,
  );
}

/**
 * Moves every key but the tag order beneath a Metrics row, which only opens.
 */
function nestMetrics(items: readonly CascaderNode[]): CascaderNode[] {
  const rows: CascaderNode[] = [];
  const measures: CascaderNode[] = [];

  // A loop rather than `filter` keeps the call stack shallow.
  for (const item of items) {
    (item.value === "ORDER" || item.value === TAG_SORT_PARENT
      ? rows
      : measures
    ).push(item);
  }

  if (measures.length > 0) {
    rows.push({
      children: measures,
      data: { folder: true, plain: true },
      description: "What each group measures.",
      icon: createElement(TagIcon, { name: "ruler" }),
      keywords: ["Metrics"],
      label: "Metrics",
      value: METRICS_PARENT,
    });
  }

  return rows;
}

/**
 * The sort a ticked value names, ascending, or nothing for a stale value.
 */
function parseSortToken(token: string): QuerySortLevel | undefined {
  if (token.startsWith(METRIC_SORT_PREFIX)) {
    const metric = parseMetrics(token.slice(METRIC_SORT_PREFIX.length))?.[0];

    return metric === undefined
      ? undefined
      : { metric, sortDirection: "ASC", sortKey: "METRIC" };
  }

  if (token.startsWith(TAG_SORT_PREFIX)) {
    return {
      sortDirection: "ASC",
      sortKey: "TAG",
      tag: token.slice(TAG_SORT_PREFIX.length),
    };
  }

  const option = SORT_OPTIONS.find((candidate) => candidate.key === token);

  return option === undefined
    ? undefined
    : { sortDirection: "ASC", sortKey: option.key };
}

/**
 * A tag row and the rows beneath it, their values marked as sorting by a tag, so they cannot be taken for a key.
 */
function prefixTagItem(item: CascaderNode): CascaderNode {
  const children: CascaderNode[] = [];

  // A loop rather than a mapping callback, which would count as one more frame.
  for (const child of item.children ?? []) {
    children.push(prefixTagItem(child));
  }

  return {
    ...item,
    ...(item.children === undefined ? {} : { children }),
    value: `${TAG_SORT_PREFIX}${item.value}`,
  };
}

/**
 * The sorts after the one at an index is replaced by a picked value, keeping its place and direction.
 */
function replaceSortAt(
  sorts: readonly QuerySortLevel[],
  index: number,
  picked: string,
): QuerySortLevel[] {
  const replacement = parseSortToken(picked);

  if (replacement === undefined) {
    return [...sorts];
  }

  const next: QuerySortLevel[] = [];

  // A loop rather than a callback keeps the call stacks shallow.
  for (const [position, sort] of sorts.entries()) {
    if (position === index) {
      next.push({ ...replacement, sortDirection: sort.sortDirection });
    } else if (toSortToken(sort) !== picked) {
      next.push(sort);
    }
  }

  return next;
}

/**
 * What a sort's facet does: flip, move left or right, keep only, or remove, where it can.
 */
function toSortFacetActions(
  sorts: readonly QuerySortLevel[],
  index: number,
  context: Readonly<{
    isDefault: boolean;
    moveListItem: UseFacetMenuResult["moveListItem"];
    onSortChange: (sort: QuerySortLevel[]) => void;
  }>,
): Pick<
  QueryFacetEllipsisCapabilities,
  "onMoveLeft" | "onMoveRight" | "onOnly" | "onRemove" | "onReverse"
> {
  const { isDefault, moveListItem, onSortChange } = context;
  const current = sorts[index];

  return {
    onMoveLeft:
      index === 0
        ? undefined
        : () => {
            onSortChange(moveListItem(sorts, index, -1));
          },
    onMoveRight:
      index === sorts.length - 1
        ? undefined
        : () => {
            onSortChange(moveListItem(sorts, index, 1));
          },
    onOnly:
      sorts.length === 1 || current === undefined
        ? undefined
        : () => {
            onSortChange([current]);
          },
    onRemove: isDefault
      ? undefined
      : () => {
          onSortChange(
            sorts.length === 1
              ? []
              : sorts.filter((_, position) => position !== index),
          );
        },
    onReverse: () => {
      onSortChange(flipSortAt(sorts, index));
    },
  };
}

/**
 * The nested choices: the tag order holding each tag root with its tags beneath, then Metrics holding the keys.
 */
function toSortItems(
  tags: readonly CascaderNode[],
  keysOffered: readonly QuerySortKey[] | undefined,
): CascaderNode[] {
  const items = createKeyItems(keysOffered);
  const [parent] = tags;

  if (parent === undefined) {
    return nestMetrics(items);
  }

  const roots: CascaderNode[] = [];
  const order = items.find((item) => item.value === "ORDER");

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const root of parent.children ?? []) {
    roots.push(prefixTagItem(root));
  }

  if (order === undefined) {
    items.unshift({ ...parent, children: roots, value: TAG_SORT_PARENT });
  } else {
    order.children = roots;
    order.icon = parent.icon;
  }

  return nestMetrics(items);
}

/** The sorts after a list click: sorts still ticked keep their place and direction, newly ticked ones follow, ascending; none is empty. */
function toSorts(
  next: readonly string[],
  previous: readonly QuerySortLevel[],
): QuerySortLevel[] {
  const kept = previous.filter((sort) => next.includes(toSortToken(sort)));
  const keptTokens = new Set(kept.map((sort) => toSortToken(sort)));
  const added: QuerySortLevel[] = [];

  for (const token of next) {
    const sort = keptTokens.has(token) ? undefined : parseSortToken(token);

    if (sort !== undefined) {
      added.push(sort);
    }
  }

  return [...kept, ...added];
}

/**
 * A sort's token in the list: its key, or the tag a tag sort ranks by after a prefix.
 */
function toSortToken(sort: QuerySortLevel): string {
  if (sort.sortKey === "METRIC") {
    return `${METRIC_SORT_PREFIX}${sort.metric ?? ""}`;
  }

  return sort.sortKey === "TAG"
    ? `${TAG_SORT_PREFIX}${sort.tag ?? ""}`
    : sort.sortKey;
}

/**
 * The values ticked for sorts: one for each.
 */
function toSortValue(sorts: readonly QuerySortLevel[]): string[] {
  return sorts.map((sort) => toSortToken(sort));
}
