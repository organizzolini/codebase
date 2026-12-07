import { createElement, useCallback } from "react";

import { parseMetrics } from "../../../components/layouts/metrics/metrics.utilities";
import {
  EVENT_SORT_KEYS,
  METRIC_SORT_PREFIX,
  SORT_MENU,
  SORT_OPTIONS,
  TAG_SORT_PARENT,
  TAG_SORT_PREFIX,
} from "../../../components/querying/query-bar/components/sort-strip/sort-strip.constants";
import { toUrlKey } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.utilities";
import { TagIcon } from "../../../components/tags/tag-icon/tag-icon";
import { useGroupStrip } from "../../group-strip/use-group-strip/use-group-strip";
import { isMetricLayout } from "../../layout/use-layout-parameters/layout-names.utilities";
import { useSelectStripScope } from "../use-select-strip-scope/use-select-strip-scope";

import { useSortParts } from "./hooks/use-sort-parts/use-sort-parts";

import type { StripChipProperties } from "../../../components/controls/chip/components/strip-chip/strip-chip";
import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  EventSortLevelInput,
  MetricFieldsFragment,
} from "../../../graphql/generated/operations";
import type { UseChipMenuResult } from "../../controls/use-chip-menu/use-chip-menu.types";
import type { UseGroupStripResult } from "../../group-strip/use-group-strip/use-group-strip.types";
import type { UseSortStripResult } from "./use-sort-strip.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives how the sort strip reads and writes its sorts: the choices a layout offers, each sort's chip, and the sorts a click leaves.
 */
export function useSortStrip(): UseSortStripResult {
  // 🪝 Hooks
  const { isOfferedRow, moveListItem, resolveMetrics } = useSortParts();
  const { createGroupItems } = useGroupStrip();
  const { getSelectedColumnIds, restrictGroupFields, restrictSortKeys } =
    useSelectStripScope();

  // 🏗 Setup

  // 💪 Handlers
  const createSortItems = useCallback<UseSortStripResult["createSortItems"]>(
    (fields, keysOffered) => toSortItems(fields, keysOffered, createGroupItems),
    [createGroupItems],
  );
  const createLayoutSortItems = useCallback<
    UseSortStripResult["createLayoutSortItems"]
  >(
    (layout, context, catalog) => {
      if (isMetricLayout(layout)) {
        return addMetricItems(
          createKeyItems(["order", "name"]),
          resolveMetrics(catalog, layout, context.metrics),
          catalog.bySlug,
        );
      }

      if (layout !== "table") {
        return createSortItems(context.fields);
      }

      const selected = getSelectedColumnIds(context.columns);

      return createSortItems(
        restrictGroupFields(context.fields, selected),
        restrictSortKeys(selected),
      );
    },
    [
      createSortItems,
      getSelectedColumnIds,
      restrictGroupFields,
      restrictSortKeys,
    ],
  );
  const createSortChipActions = useCallback<
    UseSortStripResult["createSortChipActions"]
  >(
    (sorts, index, context) =>
      toSortChipActions(sorts, index, { ...context, moveListItem }),
    [moveListItem],
  );
  const isSortChoice = useCallback<UseSortStripResult["isSortChoice"]>(
    (node) => node.value !== TAG_SORT_PARENT && isOfferedRow(node),
    [isOfferedRow],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    createKeyItems,
    createLayoutSortItems,
    createMetricSortItems,
    createSortChipActions,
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
function createKeyItems(keysOffered?: readonly string[]): CascaderNode[] {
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
 * The choices the metric layouts offer: the tag order, the name, then each metric measured, which orders the groups by its value.
 */
function createMetricSortItems(
  slugs: readonly string[],
  bySlug: ReadonlyMap<string, MetricFieldsFragment>,
): CascaderNode[] {
  return addMetricItems(createKeyItems(["order", "name"]), slugs, bySlug);
}

/**
 * The same sorts with the one at an index turned the other way round.
 */
function flipSortAt(
  sorts: readonly EventSortLevelInput[],
  index: number,
): EventSortLevelInput[] {
  return sorts.map((sort, position) =>
    position === index
      ? {
          ...sort,
          sortDirection: sort.sortDirection === "ASC" ? "DESC" : "ASC",
        }
      : sort,
  );
}

/**
 * The sort a ticked value names, ascending, or nothing for a stale value.
 */
function parseSortToken(token: string): EventSortLevelInput | undefined {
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
    : { sortDirection: "ASC", sortKey: EVENT_SORT_KEYS[option.key] };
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
  sorts: readonly EventSortLevelInput[],
  index: number,
  picked: string,
): EventSortLevelInput[] {
  const replacement = parseSortToken(picked);

  if (replacement === undefined) {
    return [...sorts];
  }

  const next: EventSortLevelInput[] = [];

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
 * What a sort's chip does: flip, move left or right, keep only, or remove, where it can.
 */
function toSortChipActions(
  sorts: readonly EventSortLevelInput[],
  index: number,
  context: Readonly<{
    isDefault: boolean;
    moveListItem: UseChipMenuResult["moveListItem"];
    onSortChange: (sort: EventSortLevelInput[] | undefined) => void;
  }>,
): Pick<
  StripChipProperties,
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
              ? undefined
              : sorts.filter((_, position) => position !== index),
          );
        },
    onReverse: () => {
      onSortChange(flipSortAt(sorts, index));
    },
  };
}

/**
 * The nested choices: the keys groups are ordered by, the tag order holding each tag root with its tags beneath.
 */
function toSortItems(
  fields: readonly EventGroupField[],
  keysOffered: readonly string[] | undefined,
  createGroupItems: UseGroupStripResult["createGroupItems"],
): CascaderNode[] {
  const items = createKeyItems(keysOffered);
  const [parent] = createGroupItems(
    fields.filter((field) => field.levels.length > 0),
    SORT_MENU,
  );

  if (parent === undefined) {
    return items;
  }

  const roots: CascaderNode[] = [];
  const order = items.find((item) => item.value === "order");

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const root of parent.children ?? []) {
    roots.push(prefixTagItem(root));
  }

  if (order === undefined) {
    items.push({ ...parent, children: roots, value: TAG_SORT_PARENT });
  } else {
    order.children = roots;
    order.icon = parent.icon;
    order.label = parent.label;
  }

  return items;
}

/** The sorts after a list click: sorts still ticked keep their place and direction, newly ticked ones follow, ascending; none means the default. */
function toSorts(
  next: readonly string[],
  previous: readonly EventSortLevelInput[],
): EventSortLevelInput[] | undefined {
  const kept = previous.filter((sort) => next.includes(toSortToken(sort)));
  const keptTokens = new Set(kept.map((sort) => toSortToken(sort)));
  const added: EventSortLevelInput[] = [];

  for (const token of next) {
    const sort = keptTokens.has(token) ? undefined : parseSortToken(token);

    if (sort !== undefined) {
      added.push(sort);
    }
  }

  const sorts = [...kept, ...added];

  return sorts.length === 0 ? undefined : sorts;
}

/**
 * A sort's token in the list: its key, or the tag a tag sort ranks by after a prefix.
 */
function toSortToken(sort: EventSortLevelInput): string {
  const key = toUrlKey(sort);

  if (key === "metric") {
    return `${METRIC_SORT_PREFIX}${sort.metric ?? ""}`;
  }

  return key === "tag" ? `${TAG_SORT_PREFIX}${sort.tag ?? ""}` : (key ?? "");
}

/**
 * The values ticked for sorts: one for each.
 */
function toSortValue(sorts: readonly EventSortLevelInput[]): string[] {
  return sorts.map((sort) => toSortToken(sort));
}
