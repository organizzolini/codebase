import { createElement } from "react";

import { isMetricLayout } from "../../../../../hooks/layout/use-layout-params/layout-names.utilities";
import { moveListItem } from "../../../../controls/chip/components/chip-menu/chip-menu.utilities";
import {
  parseMetrics,
  resolveMetrics,
} from "../../../../layouts/metrics/metrics.utilities";
import { TagIcon } from "../../../../tags/tag-icon/tag-icon";
import { isOfferedRow } from "../group-strip/components/group-strip-items/group-strip-items.utilities";
import { createGroupItems } from "../group-strip/group-strip.utilities";
import {
  getSelectedColumnIds,
  restrictGroupFields,
  restrictSortKeys,
} from "../select-strip/select-strip-scope.utilities";

import {
  DEFAULT_SORT_LABEL,
  METRIC_SORT_PREFIX,
  SORT_MENU,
  SORT_OPTIONS,
  TAG_SORT_PARENT,
  TAG_SORT_PREFIX,
} from "./sort-strip.constants";

import type {
  EventSortLevelInput,
  MetricFieldsFragment,
} from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../hooks/layout/use-layout-params/layout-names.types";
import type { StripChipProperties } from "../../../../controls/chip/components/strip-chip/strip-chip";
import type { MetricCatalog } from "../../../../layouts/metrics/metrics.types";
import type { EventGroupField } from "../group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../group-strip/components/event-group-tree/event-group-tree.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔏 Private Functions

/**
 * The keys groups are ordered by, all or those offered.
 */
export function createKeyItems(
  keysOffered?: readonly string[],
): CascaderNode[] {
  return SORT_OPTIONS.filter(
    (option) => keysOffered === undefined || keysOffered.includes(option.key),
  ).map((option) => ({
    description: option.description,
    icon: createElement(TagIcon, { name: option.icon }),
    keywords: [option.label],
    label: option.label,
    value: option.key,
  }));
}

/**
 * The choices a layout offers: the metric layouts' own, in the table those of the columns selected, else every one.
 */
export function createLayoutSortItems(
  layout: LayoutName,
  context: Readonly<{
    columns: readonly string[] | undefined;
    fields: readonly EventGroupField[];
    metrics: readonly string[] | undefined;
  }>,
  catalog: Readonly<MetricCatalog>,
): CascaderNode[] {
  if (isMetricLayout(layout)) {
    return createMetricSortItems(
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
}

/**
 * The choices the metric layouts offer: the tag order, the name, then each metric measured, which orders the groups by its value.
 */
export function createMetricSortItems(
  slugs: readonly string[],
  bySlug: ReadonlyMap<string, MetricFieldsFragment>,
): CascaderNode[] {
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
}

/**
 * What a sort's chip does: flip, move left or right, keep only, or remove, where it can.
 */
export function createSortChipActions(
  sorts: readonly GroupSort[],
  index: number,
  context: Readonly<{
    isDefault: boolean;
    onSortChange: (sort: GroupSort[] | undefined) => void;
  }>,
): Pick<
  StripChipProperties,
  "onMoveLeft" | "onMoveRight" | "onOnly" | "onRemove" | "onReverse"
> {
  const { isDefault, onSortChange } = context;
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
export function createSortItems(
  fields: readonly EventGroupField[],
  keysOffered?: readonly string[],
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

// 🌎 Public Functions

/**
 * The same sorts with the one at an index turned the other way round.
 */
export function flipSortAt(
  sorts: readonly GroupSort[],
  index: number,
): GroupSort[] {
  return sorts.map((sort, position) =>
    position === index
      ? { ...sort, direction: sort.direction === "asc" ? "desc" : "asc" }
      : sort,
  );
}

/**
 * The symbol that leads a sort's chip: a metric's own icon, else the sort's.
 */
export function getSortChipIcon(
  sort: GroupSort,
  fields: readonly EventGroupField[],
  bySlug: ReadonlyMap<string, MetricFieldsFragment>,
): ReactNode {
  if (sort.key !== "metric") {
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
export function getSortIcon(
  sort: GroupSort,
  fields: readonly EventGroupField[],
): ReactNode {
  if (sort.key !== "tag") {
    const option = SORT_OPTIONS.find((candidate) => candidate.key === sort.key);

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
 * Whether a row can be ticked as a sort: not the Tag row, nor a folder.
 */
export function isSortChoice(node: Readonly<CascaderNode>): boolean {
  return node.value !== TAG_SORT_PARENT && isOfferedRow(node);
}

/**
 * The name a sort's chip shows: its key's, or for a tag its root's, then the tag when it is not the root's own.
 */
export function labelSort(
  sort: GroupSort,
  fields: readonly EventGroupField[],
): string {
  if (sort.key !== "tag") {
    return (
      SORT_OPTIONS.find((option) => option.key === sort.key)?.label ?? sort.key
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
}

/**
 * The name a sort's chip shows: a metric's label, else the sort's.
 */
export function labelSortChip(
  sort: GroupSort,
  fields: readonly EventGroupField[],
  bySlug: ReadonlyMap<string, MetricFieldsFragment>,
): string {
  if (sort.key !== "metric") {
    return labelSort(sort, fields);
  }

  return findSortMetric(sort, bySlug)?.name ?? "Metric";
}

/**
 * The names the sorts' chips show, in order; the default sort's is its own.
 */
export function listSortNames(
  sorts: readonly GroupSort[],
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
export function pathSort(
  sort: GroupSort,
  fields: readonly EventGroupField[],
): string | undefined {
  for (const field of sort.key === "tag" ? fields : []) {
    const node = field.nodes.find((candidate) => candidate.id === sort.tag);

    if (node !== undefined) {
      return `${field.label} › ${node.name}`;
    }
  }

  return undefined;
}

/**
 * The sorts after the one at an index is replaced by a picked value, keeping its place and direction.
 */
export function replaceSortAt(
  sorts: readonly GroupSort[],
  index: number,
  picked: string,
): GroupSort[] {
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
}

/**
 * The sorts as the API's sort input, in order; a metric sort has none, the metric layouts order it.
 */
export function toEventSortInput(
  sorts: readonly GroupSort[],
): EventSortLevelInput[] {
  const levels: EventSortLevelInput[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const sort of sorts) {
    if (sort.key === "metric") {
      continue;
    }

    levels.push({
      direction: sort.direction,
      key: sort.key,
      ...(sort.metric === undefined ? {} : { metric: sort.metric }),
      ...(sort.tag === undefined ? {} : { tag: sort.tag }),
    });
  }

  return levels;
}

/** The sorts after a list click: sorts still ticked keep their place and direction, newly ticked ones follow, ascending; none means the default. */
export function toSorts(
  next: readonly string[],
  previous: readonly GroupSort[],
): GroupSort[] | undefined {
  const kept = previous.filter((sort) => next.includes(toSortToken(sort)));
  const keptTokens = new Set(kept.map((sort) => toSortToken(sort)));
  const added: GroupSort[] = [];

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
 * The values ticked for sorts: one for each.
 */
export function toSortValue(sorts: readonly GroupSort[]): string[] {
  return sorts.map((sort) => toSortToken(sort));
}

/**
 * The metric a metric sort orders by, or nothing when the catalog lacks it.
 */
function findSortMetric(
  sort: GroupSort,
  bySlug: ReadonlyMap<string, MetricFieldsFragment>,
): MetricFieldsFragment | undefined {
  const slug = parseMetrics(sort.metric)?.[0];

  return slug === undefined ? undefined : bySlug.get(slug);
}

/**
 * The sort a ticked value names, ascending, or nothing for a stale value.
 */
function parseSortToken(token: string): GroupSort | undefined {
  if (token.startsWith(METRIC_SORT_PREFIX)) {
    const metric = parseMetrics(token.slice(METRIC_SORT_PREFIX.length))?.[0];

    return metric === undefined
      ? undefined
      : { direction: "asc", key: "metric", metric };
  }

  if (token.startsWith(TAG_SORT_PREFIX)) {
    return {
      direction: "asc",
      key: "tag",
      tag: token.slice(TAG_SORT_PREFIX.length),
    };
  }

  const option = SORT_OPTIONS.find((candidate) => candidate.key === token);

  return option === undefined
    ? undefined
    : { direction: "asc", key: option.key };
}

/**
 * A tag row and the rows beneath it, their values marked as sorting by a tag, so they cannot be taken for a key.
 */
function prefixTagItem(item: CascaderNode): CascaderNode {
  return {
    ...item,
    ...(item.children === undefined
      ? {}
      : { children: item.children.map((child) => prefixTagItem(child)) }),
    value: `${TAG_SORT_PREFIX}${item.value}`,
  };
}

/**
 * A sort's token in the list: its key, or the tag a tag sort ranks by after a prefix.
 */
function toSortToken(sort: GroupSort): string {
  if (sort.key === "metric") {
    return `${METRIC_SORT_PREFIX}${sort.metric ?? ""}`;
  }

  return sort.key === "tag" ? `${TAG_SORT_PREFIX}${sort.tag ?? ""}` : sort.key;
}
