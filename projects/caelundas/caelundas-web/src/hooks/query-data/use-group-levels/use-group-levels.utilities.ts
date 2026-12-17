import { toEventGroupingInput } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";

import { TOP_LEVEL } from "./use-group-levels.constants";

import type {
  EventsReadQuery,
  GroupNodeRead,
  GroupPageRead,
  LoadedGroup,
  PageData,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { GroupTree } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-groups.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type {
  EventFilterGroupInput,
  EventGroupLevelInput,
} from "../../../graphql/generated/operations";
import type {
  GroupLevelsQuery,
  GroupLevelsStore,
  KeptStore,
  LoadedEvents,
  LoadedLevel,
  RegisteredGroup,
} from "./use-group-levels.types";

// 🌎 Public Functions

/**
 * The store with a page of a group's events added: a later page follows the events kept; one that is not later changes nothing.
 */
export function applyEvents(
  previous: GroupLevelsStore,
  key: string,
  entry: Readonly<{ parent: string; read: LoadedEvents }>,
): GroupLevelsStore {
  return mergeEvents(previous.key === key ? previous : emptyStore(key), entry);
}

/**
 * The store with pages added, on a store of the same query: a store of an earlier query starts over.
 */
export function applyPages(
  previous: GroupLevelsStore,
  key: string,
  pages: readonly GroupPageRead[],
): GroupLevelsStore {
  return mergePages(previous.key === key ? previous : emptyStore(key), pages);
}

/**
 * How many levels a grouping makes in the tree; the color-by field is not one.
 */
export function countGroupLevels(
  grouping: EventsReadQuery["grouping"],
): number {
  return grouping?.levels?.length ?? 0;
}

/**
 * What a query has kept before its first answer.
 */
export function emptyStore(key: string): GroupLevelsStore {
  return { events: new Map(), key, levels: new Map() };
}

/**
 * The depth that opens every level beneath a parent down to the first events of the last. The empty id is the top level.
 */
export function expandDepth(levelCount: number, parentId: string): number {
  return levelCount - countLevels(parentId) + 1;
}

/**
 * Open groups needing a read: a last-level group wants its events at once; an unloaded other is asked as a parent.
 */
export function findMissing(
  store: GroupLevelsStore,
  open: readonly string[],
  levelCount = 0,
): { events: string[]; parents: string[] } {
  const known = new Map<string, boolean>();
  const events: string[] = [];
  const parents: string[] = [];

  for (const level of store.levels.values()) {
    for (const node of level.nodes) {
      known.set(node.id, node.hasChildren);
    }
  }

  for (const id of open) {
    const missing = findMissingRead(
      store,
      id,
      known.get(id) ?? !isLastLevel(id, levelCount),
    );

    if (missing === "events") {
      events.push(id);
    } else if (missing === "level") {
      parents.push(id);
    }
  }

  return { events, parents };
}

/**
 * What is kept with a page of a group's events added, when the events are of the tree kept; any other tree's change nothing.
 */
export function keepEvents(
  previous: KeptStore,
  tree: GroupTree,
  entry: Readonly<{ parent: string; read: LoadedEvents }>,
): KeptStore {
  return previous.tree === tree
    ? {
        ...previous,
        store: mergeEvents(previous.store, entry),
      }
    : previous;
}

/**
 * What is kept with pages added, when the pages are of the tree kept; any other tree's change nothing.
 */
export function keepPages(
  previous: KeptStore,
  tree: GroupTree,
  pages: readonly GroupPageRead[],
): KeptStore {
  return previous.tree === tree
    ? {
        ...previous,
        store: mergePages(previous.store, pages),
      }
    : previous;
}

/**
 * The id and level of every group a layout draws, at every level, in the order of the tree.
 */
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

/**
 * The store with a page of a group's events added, on the same query: a page that is not later changes nothing.
 */
export function mergeEvents(
  base: GroupLevelsStore,
  entry: Readonly<{ parent: string; read: LoadedEvents }>,
): GroupLevelsStore {
  const kept = base.events.get(entry.parent);

  if (kept === undefined) {
    return {
      ...base,
      events: new Map(base.events).set(entry.parent, entry.read),
    };
  }

  return entry.read.page.page > kept.page.page
    ? {
        ...base,
        events: new Map(base.events).set(entry.parent, {
          ...entry.read,
          events: [...kept.events, ...entry.read.events],
        }),
      }
    : base;
}

/**
 * The store with pages added: a later page of a level follows those kept, an older one changes nothing, and events keep their groups.
 */
export function mergePages(
  store: GroupLevelsStore,
  pages: readonly GroupPageRead[],
): GroupLevelsStore {
  const events = new Map(store.events);
  const levels = new Map(store.levels);

  for (const read of pages) {
    const kept = levels.get(read.parent);

    // A page that is not newer than the last kept has nothing the level lacks.
    if (kept === undefined) {
      levels.set(read.parent, { nodes: read.nodes, page: read.page });
    } else if (read.page.page > kept.page.page) {
      levels.set(read.parent, {
        nodes: [...kept.nodes, ...read.nodes],
        page: read.page,
      });
    }

    for (const node of read.nodes) {
      if (node.events !== null) {
        events.set(node.id, node.events);
      }
    }
  }

  return { ...store, events, levels };
}

/**
 * The ids of the groups a read opened: those that arrived with their next level or their events.
 */
export function readOpened(pages: readonly GroupPageRead[]): string[] {
  const opened = new Set<string>();

  // Loops rather than callbacks keep the call stack flat.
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

/**
 * What a hook keeps of a tree when it starts from it: the levels and events the load read, and none for no tree.
 */
export function startKept(tree: GroupTree | null, serial: number): KeptStore {
  return { serial, store: tree?.store ?? emptyStore(""), tree };
}

/**
 * A thrown value as an error.
 */
export function toError(reason: unknown): Error {
  return reason instanceof Error ? reason : new Error(String(reason));
}

/**
 * What a layout's groups are read by: days, filter, grouping and sort without a metric sort, plus what each layout asks for.
 */
export function toGroupLevelsQuery(
  options: Readonly<{
    days: readonly [string, string];
    extras: GroupLevelsQuery["extras"];
    /** The filter as the API reads it: written by the caller, so its call stack is not under every read. */
    filter?: EventFilterGroupInput | null | undefined;
    grouping: readonly EventGroupLevelInput[];
    /** The top level's page, from 1; the first when absent. */
    page?: number | undefined;
    pageSize: number;
    select: GroupLevelsQuery["select"];
    sort: readonly QuerySortLevel[] | undefined;
  }>,
): GroupLevelsQuery {
  const sort = toGroupSort(options.sort);

  return {
    days: options.days,
    extras: options.extras,
    filter: options.filter ?? null,
    grouping: toEventGroupingInput(options.grouping),
    page: options.page ?? 1,
    pageSize: options.pageSize,
    select: options.select,
    sort: sort.length > 0 ? sort : undefined,
  };
}

/**
 * Each level a store holds, as the read that brought it: its parent, groups and page.
 */
export function toLevelReads(store: GroupLevelsStore): GroupPageRead[] {
  const reads: GroupPageRead[] = [];

  // A loop rather than a callback keeps the call stack flat.
  for (const [parent, level] of store.levels) {
    reads.push({ nodes: [...level.nodes], page: level.page, parent });
  }

  return reads;
}

/**
 * The groups of a level, each with its next level as far as loaded: children are null until their level is, empty when none.
 */
export function toLoadedGroups(
  store: GroupLevelsStore,
  parent: string,
): LoadedGroup[] | null {
  const level: LoadedLevel | undefined = store.levels.get(parent);

  if (level === undefined) {
    return null;
  }

  return level.nodes.map((node) => toLoadedGroup(store, node));
}

/**
 * Where each loaded level sits among its pages, by its parent's id.
 */
export function toPages(store: GroupLevelsStore): Map<string, PageData> {
  const pages = new Map<string, PageData>();

  for (const [parent, level] of store.levels) {
    pages.set(parent, level.page);
  }

  return pages;
}

/**
 * The parents to ask the API for: none for the top level, which it reads when no parent is named.
 */
export function toParents(parent: string): string[] {
  return parent === TOP_LEVEL ? [] : [parent];
}

// 🔏 Private Functions

/**
 * How many levels an id names: one for each `/<n>:` segment.
 */
function countLevels(id: string): number {
  return id.match(/\/\d+:/gu)?.length ?? 0;
}

/**
 * What an open group lacks: its level when it has children, its events when it has none.
 */
function findMissingRead(
  store: GroupLevelsStore,
  id: string,
  hasChildren: boolean,
): "events" | "level" | null {
  if (hasChildren) {
    return store.levels.has(id) ? null : "level";
  }

  return store.events.has(id) ? null : "events";
}

/**
 * Whether an id names a group at the last of a grouping's levels, which has no children; false when the grouping has none.
 */
function isLastLevel(id: string, levelCount: number): boolean {
  // Counted here rather than by countLevels, which would be one more frame beneath every read.
  const named = id.match(/\/\d+:/gu)?.length ?? 0;

  return levelCount > 0 && named >= levelCount;
}

/**
 * The sorts without a metric sort: the API orders groups by a metric only on the metric layouts.
 */
function toGroupSort(
  sort: readonly QuerySortLevel[] | undefined,
): QuerySortLevel[] {
  const levels: QuerySortLevel[] = [];

  for (const level of sort ?? []) {
    if (level.sortKey !== "METRIC") {
      levels.push(level);
    }
  }

  return levels;
}

/**
 * One group with what the store holds beneath it.
 */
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
