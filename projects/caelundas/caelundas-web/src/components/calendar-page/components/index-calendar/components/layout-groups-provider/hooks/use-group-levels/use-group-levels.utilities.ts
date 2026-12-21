import { CALENDAR_EVENT_COLUMNS } from "../../../../../../../calendar-frame/events-api.constants";
import { NATURAL_COLLATOR } from "../../../../../../../layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants";
import { TAG_FIELD_PREFIX } from "../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { ALL_TAGS_FIELD } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.constants";

import {
  emptyStore,
  mergeEvents,
  mergePages,
} from "./hooks/use-group-level-store/calendar-group-store.utilities";
import {
  PENDING_EVENT_LIMIT,
  PENDING_GROUP_COUNT,
  TOP_LEVEL,
} from "./hooks/use-group-level-store/calendar-group-tree.constants";

import type {
  CalendarGroupFieldsFragment,
  MetricValueFieldsFragment,
} from "../../../../../../../../graphql/generated/operations";
import type {
  CalendarEventsRead,
  GroupNodeRead,
  GroupPageRead,
  LoadedGroup,
  PageData,
} from "../../../../../../../calendar-frame/events-api.types";
import type {
  GroupLevelsQuery,
  GroupLevelsStore,
  GroupTree,
  LoadedEvents,
  LoadedLevel,
} from "./hooks/use-group-level-store/calendar-group-tree.types";
import type {
  KeptStore,
  PendingContents,
  RegisteredGroup,
} from "./use-group-levels.types";

// 🌎 Public Functions

/** Builds an empty-side metric fallback map: 0 for every `zeroIfEmpty` slug. */
export function createEmptyMetricMap(
  extras: GroupLevelsQuery["extras"],
): Map<string, null | number> {
  const values = new Map<string, null | number>();

  for (const slug of extras?.zeroIfEmpty ?? ["events"]) {
    values.set(slug, 0);
  }

  return values;
}

/** Depth opening every level beneath a parent down to the last level's first events. */
export function expandDepth(levelCount: number, parentId: string): number {
  return levelCount - (parentId.match(/\/\d+:/gu)?.length ?? 0) + 1;
}

/**
 * What an open group still waits for, or null when it is closed, failed, or has what it needs read.
 */
export function getPendingContents(
  group: Pick<LoadedGroup, "children" | "events" | "hasChildren" | "id">,
  view: Readonly<{
    count: number;
    failed: ReadonlySet<string>;
    isOpen: boolean;
  }>,
): null | PendingContents {
  if (!view.isOpen || view.failed.has(group.id)) {
    return null;
  }

  if (group.hasChildren) {
    return group.children === null
      ? { count: PENDING_GROUP_COUNT, kind: "groups" }
      : null;
  }

  const count = Math.min(view.count, PENDING_EVENT_LIMIT);

  return group.events === null && count > 0 ? { count, kind: "events" } : null;
}

/** What is kept with both pages and leaf event pages added from a batch. */
export function keepBatch(
  previous: KeptStore,
  tree: GroupTree,
  batch: Readonly<{
    events: readonly { parent: string; read: LoadedEvents }[];
    levels: readonly GroupPageRead[];
  }>,
): KeptStore {
  if (previous.tree !== tree) {
    return previous;
  }

  let { store } = previous;

  if (batch.levels.length > 0) {
    store = mergePages(store, batch.levels);
  }

  for (const entry of batch.events) {
    store = mergeEvents(store, entry);
  }

  return { ...previous, store };
}

/** What is kept with a page of a group's events added when it belongs to the active tree. */
export function keepEvents(
  previous: KeptStore,
  tree: GroupTree,
  entry: Readonly<{ parent: string; read: LoadedEvents }>,
): KeptStore {
  return previous.tree === tree
    ? { ...previous, store: mergeEvents(previous.store, entry) }
    : previous;
}

/** What is kept with pages added when they belong to the active tree. */
export function keepPages(
  previous: KeptStore,
  tree: GroupTree,
  pages: readonly GroupPageRead[],
): KeptStore {
  return previous.tree === tree
    ? { ...previous, store: mergePages(previous.store, pages) }
    : previous;
}

/** The id and level of every group a layout draws, at every level, in tree order. */
export function listLoadedGroups(groups: readonly RegisteredGroup[]): {
  ids: string[];
  levels: number[];
} {
  const ids: string[] = [];
  const levels: number[] = [];
  const pending = [...groups].toReversed();

  // A loop rather than recursion keeps the call stack flat however deep the tree goes.
  for (let group = pending.pop(); group !== undefined; group = pending.pop()) {
    ids.push(group.id);
    levels.push(group.level);
    pending.push(...(group.children ?? []).toReversed());
  }

  return { ids, levels };
}

/** The ids of groups a read opened: those that arrived with their next level or events. */
export function readOpened(pages: readonly GroupPageRead[]): string[] {
  const opened = new Set<string>();

  for (const read of pages) {
    opened.add(read.parent);

    for (const node of read.nodes) {
      if (node.events !== null) {
        opened.add(node.id);
      }
    }
  }

  opened.delete(TOP_LEVEL);

  return [...opened];
}

/** Initial kept store for a tree, or an empty store when there is none. */
export function startKept(tree: GroupTree | null, serial: number): KeptStore {
  return { serial, store: tree?.store ?? emptyStore(""), tree };
}

/** A thrown value as an error. */
export function toError(reason: unknown): Error {
  return reason instanceof Error ? reason : new Error(String(reason));
}

/** Maps all wave level answers (and optional previous-period answers) into `GroupPageRead[]`. */
export function toGroupPages(
  answers: readonly CalendarEventsRead[],
  levelSlots: readonly {
    currentIndex: number;
    parent: string;
    previousIndex?: number;
  }[],
  query: GroupLevelsQuery,
): GroupPageRead[] {
  const levels: GroupPageRead[] = [];
  const emptyValues = createEmptyMetricMap(query.extras);

  for (const slot of levelSlots) {
    const groupPage = answers[slot.currentIndex]?.groupPage;

    if (groupPage) {
      const level = slot.parent.split("/").length - 1;
      const previousData = readPreviousByKey(answers, slot.previousIndex, {
        emptyValues,
        extras: query.extras,
      });
      const nodes: GroupNodeRead[] = [];

      for (const raw of groupPage.nodes) {
        nodes.push({
          count: readEventsCount(raw.values),
          events: null,
          hasChildren: nodeHasChildren(raw.key, level, query),
          id: `${slot.parent}/${String(level)}:${raw.key ?? ""}`,
          key: raw.key,
          label: raw.label,
          level,
          ...readColumnCountsEntry(raw.values, query.extras),
          ...readMetricValuesEntry(raw, query.extras, previousData),
        });
      }

      for (const previous of new Set(previousData.nodes)) {
        const at = findInsertIndex(nodes, previous.key);

        if (at !== -1) {
          nodes.splice(
            at,
            0,
            buildCompareOnlyNode(previous, {
              emptyValues,
              extras: query.extras,
              hasChildren: nodeHasChildren(previous.key, level, query),
              level,
              parent: slot.parent,
            }),
          );
        }
      }

      levels.push({
        nodes,
        page: {
          ...groupPage.page,
          total: Math.max(groupPage.page.total, nodes.length),
        },
        parent: slot.parent,
      });
    }
  }

  return levels;
}

/** Each level a store holds, as the read that brought it: parent, groups and page. */
export function toLevelReads(store: GroupLevelsStore): GroupPageRead[] {
  const reads: GroupPageRead[] = [];

  for (const [parent, level] of store.levels) {
    reads.push({ nodes: [...level.nodes], page: level.page, parent });
  }

  return reads;
}

/** Groups of a level with their loaded subgroups; children are null until loaded. */
export function toLoadedGroups(
  store: GroupLevelsStore,
  parent: string,
): LoadedGroup[] | null {
  const level: LoadedLevel | undefined = store.levels.get(parent);

  return level === undefined
    ? null
    : level.nodes.map((node) => toLoadedGroup(store, node));
}

/** Where each loaded level sits among its pages, by its parent's id. */
export function toPages(store: GroupLevelsStore): Map<string, PageData> {
  const pages = new Map<string, PageData>();

  for (const [parent, level] of store.levels) {
    pages.set(parent, level.page);
  }

  return pages;
}

// 🔏 Private Functions

/** Builds a compare-only group node for a previous-period entry absent now. */
function buildCompareOnlyNode(
  previous: CalendarGroupFieldsFragment,
  context: Readonly<{
    emptyValues: ReadonlyMap<string, null | number>;
    extras: GroupLevelsQuery["extras"];
    hasChildren: boolean;
    level: number;
    parent: string;
  }>,
): GroupNodeRead {
  const byMetric = new Map(context.emptyValues);

  for (const item of previous.values) {
    byMetric.set(item.metric, item.value);
  }

  const values: MetricValueFieldsFragment[] = [];

  for (const metric of new Set(context.extras?.metrics)) {
    values.push({
      metric,
      previous: byMetric.get(metric) ?? null,
      value: context.emptyValues.get(metric) ?? null,
    });
  }

  return {
    count: 0,
    events: null,
    hasChildren: context.hasChildren,
    id: `${context.parent}/${String(context.level)}:${previous.key ?? ""}`,
    key: previous.key,
    label: previous.label,
    level: context.level,
    values,
  };
}

/** Finds natural key insertion position for a compare-only node, or -1 if already present. */
function findInsertIndex(
  nodes: readonly GroupNodeRead[],
  key: null | string,
): number {
  let insertAt = nodes.length;

  for (const [index, existing] of nodes.entries()) {
    if (existing.key === key) {
      return -1;
    }

    if (
      existing.key === null ||
      NATURAL_COLLATOR.compare(key ?? "\uFFFD", existing.key) < 0
    ) {
      insertAt = Math.min(insertAt, index);
    }
  }

  return insertAt;
}

/** Whether a node at `level` has a child level to open into. */
function nodeHasChildren(
  key: null | string,
  level: number,
  query: GroupLevelsQuery,
): boolean {
  const nextLevel = query.grouping?.levels?.[level + 1];

  if (nextLevel === undefined) {
    return false;
  }

  if (nextLevel.field !== ALL_TAGS_FIELD) {
    return true;
  }

  return (
    key !== null &&
    (query.groupableParents === undefined ||
      query.groupableParents.includes(key))
  );
}

/** Reads `{ columnCounts }` in the exact order of `extras.columns`, or `{}`. */
function readColumnCountsEntry(
  values: readonly MetricValueFieldsFragment[],
  extras: GroupLevelsQuery["extras"],
): Pick<GroupNodeRead, "columnCounts"> {
  const columns = extras?.columns ?? [];

  if (columns.length === 0) {
    return {};
  }

  const byMetric = new Map<string, number>();

  for (const item of values) {
    byMetric.set(item.metric, Number(item.value));
  }

  const columnCounts: number[] = [];

  for (const column of columns) {
    const metricKey = CALENDAR_EVENT_COLUMNS.has(column)
      ? `column:${column}`
      : `tag:${column.replace(TAG_FIELD_PREFIX, "")}`;

    columnCounts.push(byMetric.get(metricKey) ?? 0);
  }

  return { columnCounts };
}

/** Reads the `events` count from a group node's metric values. */
function readEventsCount(values: readonly MetricValueFieldsFragment[]): number {
  for (const item of values) {
    if (item.metric === "events") {
      return item.value ?? 0;
    }
  }

  return 0;
}

/** Reads `{ values }` for a current node, merging optional previous values. */
function readMetricValuesEntry(
  raw: CalendarGroupFieldsFragment,
  extras: GroupLevelsQuery["extras"],
  previousMap: Readonly<{
    byKey: Map<null | string, Map<string, null | number>>;
    fallback: Map<string, null | number>;
  }>,
): Pick<GroupNodeRead, "values"> {
  const metricSet = new Set(extras?.metrics);

  if (metricSet.size === 0) {
    return {};
  }

  const current = new Map<string, null | number>();

  for (const item of raw.values) {
    current.set(item.metric, item.value);
  }

  const previous = previousMap.byKey.get(raw.key) ?? previousMap.fallback;
  const mapped: MetricValueFieldsFragment[] = [];

  for (const metric of metricSet) {
    mapped.push({
      metric,
      previous: previous.get(metric) ?? null,
      value: current.get(metric) ?? null,
    });
  }

  return { values: mapped };
}

/** Indexes optional previous-period group metric maps and nodes for compare mode. */
function readPreviousByKey(
  answers: readonly CalendarEventsRead[],
  previousIndex: number | undefined,
  context: Readonly<{
    emptyValues: ReadonlyMap<string, null | number>;
    extras: GroupLevelsQuery["extras"];
  }>,
): {
  byKey: Map<null | string, Map<string, null | number>>;
  fallback: Map<string, null | number>;
  nodes: readonly CalendarGroupFieldsFragment[] | undefined;
} {
  const byKey = new Map<null | string, Map<string, null | number>>();
  const groupPage =
    previousIndex === undefined ? null : answers[previousIndex]?.groupPage;

  if (!groupPage || new Set(context.extras?.metrics).size === 0) {
    return { byKey, fallback: new Map(), nodes: undefined };
  }

  for (const node of groupPage.nodes) {
    const values = new Map(context.emptyValues);

    for (const item of node.values) {
      values.set(item.metric, item.value);
    }

    byKey.set(node.key, values);
  }

  return {
    byKey,
    fallback: new Map(context.emptyValues),
    nodes: groupPage.nodes,
  };
}

/** One group with what the store holds beneath it. */
function toLoadedGroup(
  store: GroupLevelsStore,
  node: GroupNodeRead,
): LoadedGroup {
  const events: LoadedEvents | undefined = store.events.get(node.id);

  return {
    children: node.hasChildren ? toLoadedGroups(store, node.id) : [],
    count: node.count,
    events: events ?? null,
    hasChildren: node.hasChildren,
    id: node.id,
    key: node.key,
    label: node.label,
    level: node.level,
    ...(node.columnCounts === undefined
      ? {}
      : { columnCounts: node.columnCounts }),
    ...(node.dayCounts === undefined ? {} : { dayCounts: node.dayCounts }),
    ...(node.previews === undefined ? {} : { previews: node.previews }),
    ...(node.values === undefined ? {} : { values: node.values }),
  };
}
