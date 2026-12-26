import { NATURAL_COLLATOR } from "../../../../../../../layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants";
import { toGroupId } from "../../../calendar-providers/hooks/use-open-query/open-places.utilities";

import {
  readColumnCountsEntry,
  readEventCounts,
} from "./calendar-events-api.utilities";
import { TOP_LEVEL } from "./hooks/use-group-level-store/calendar-group-tree.constants";

import type {
  CalendarEventsRead,
  CalendarGroupRead,
  GroupNodeRead,
  GroupPageRead,
  LoadedGroup,
  MetricValue,
  PageData,
  PendingContents,
} from "../../../../../../../calendar-frame/events-api.types";
import type {
  GroupLevelsQuery,
  GroupLevelsStore,
  LoadedEvents,
  LoadedLevel,
} from "./hooks/use-group-level-store/calendar-group-tree.types";
import type { RegisteredGroup } from "./use-group-levels.types";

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
    return group.children === null ? { kind: "groups" } : null;
  }

  return group.events === null && view.count > 0 ? { kind: "events" } : null;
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
          ...readEventCounts(raw),
          events: null,
          hasChildren: nodeHasChildren(level, query),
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
              // A group only in the previous period has no events now.
              counts: readEventCounts({ values: [] }),
              emptyValues,
              extras: query.extras,
              hasChildren: nodeHasChildren(level, query),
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

/** Groups of a level with their loaded subgroups; children are null until loaded. */
export function toLoadedGroups(
  store: GroupLevelsStore,
  parent: string,
  placed: ReadonlyMap<
    string,
    ReadonlyMap<string, LoadedEvents>
  > = indexPlacedEvents(store),
): LoadedGroup[] | null {
  const level: LoadedLevel | undefined = store.levels.get(parent);

  return level === undefined
    ? null
    : level.nodes.map((node) => toLoadedGroup(store, node, placed));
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
  previous: CalendarGroupRead,
  context: Readonly<{
    counts: Pick<GroupNodeRead, "count">;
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

  const values: MetricValue[] = [];

  for (const metric of new Set(context.extras?.metrics)) {
    values.push({
      metric,
      previous: byMetric.get(metric) ?? null,
      value: context.emptyValues.get(metric) ?? null,
    });
  }

  return {
    ...context.counts,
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

/** The events read for one place alone, by group and then by place. */
function indexPlacedEvents(
  store: GroupLevelsStore,
): Map<string, Map<string, LoadedEvents>> {
  const placed = new Map<string, Map<string, LoadedEvents>>();

  for (const [id, read] of store.events) {
    const groupId = toGroupId(id);

    if (groupId !== id) {
      const places = placed.get(groupId) ?? new Map<string, LoadedEvents>();

      placed.set(
        groupId,
        places.set(id.slice(0, id.length - groupId.length), read),
      );
    }
  }

  return placed;
}

/** Whether a node at `level` has a child level to open into. */
function nodeHasChildren(level: number, query: GroupLevelsQuery): boolean {
  return query.grouping?.levels[level + 1] !== undefined;
}

/** Reads `{ values }` for a current node, merging optional previous values. */
function readMetricValuesEntry(
  raw: CalendarGroupRead,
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
  const mapped: MetricValue[] = [];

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
  nodes: readonly CalendarGroupRead[] | undefined;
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
  placed: ReadonlyMap<string, ReadonlyMap<string, LoadedEvents>>,
): LoadedGroup {
  const events: LoadedEvents | undefined = store.events.get(node.id);
  const placeEvents = placed.get(node.id);

  return {
    children: node.hasChildren ? toLoadedGroups(store, node.id, placed) : [],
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
    ...(node.periodCounts === undefined
      ? {}
      : { periodCounts: node.periodCounts }),
    ...(placeEvents === undefined ? {} : { placeEvents }),
    ...(node.spanCounts === undefined ? {} : { spanCounts: node.spanCounts }),
    ...(node.values === undefined ? {} : { values: node.values }),
  };
}
