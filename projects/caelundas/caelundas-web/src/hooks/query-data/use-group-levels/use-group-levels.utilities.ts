import { TOP_LEVEL } from "./use-group-levels.constants";

import type {
  EventsReadQuery,
  GroupNodeRead,
  GroupPageRead,
  LoadedGroup,
  PageData,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type {
  GroupLevelsStore,
  LoadedEvents,
  LoadedLevel,
} from "./use-group-levels.types";

// 🌎 Public Functions

/**
 * The store with a page of one group's events added, on a store of the same query: a later page follows the events kept, one that is not later changes nothing.
 */
export function applyEvents(
  previous: GroupLevelsStore,
  key: string,
  entry: Readonly<{ parent: string; read: LoadedEvents }>,
): GroupLevelsStore {
  const base = previous.key === key ? previous : emptyStore(key);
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
 * The depth that opens every level beneath a parent down to the first events of the last: the levels beneath it, and one more. The empty id is the top level.
 */
export function expandDepth(levelCount: number, parentId: string): number {
  return levelCount - countLevels(parentId) + 1;
}

/**
 * The open groups that still need something read: a level when they have children, or their events when they have none. A group whose own level has not loaded is asked for as a parent, which answers its level or an empty page, unless its id is at the last of the `levelCount` levels: it has no children, so its events are asked for at once.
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
 * The store with pages added: a later page of a level follows the ones kept, one that is not later changes nothing, and each group that came with events keeps them.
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
  const opened = new Set(pages.map((read) => read.parent));

  for (const read of pages) {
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
 * A thrown value as an error.
 */
export function toError(reason: unknown): Error {
  return reason instanceof Error ? reason : new Error(String(reason));
}

/**
 * The groups of a level with each one's next level beneath it, as far as the store has loaded: a group's children are null until its level is, and empty when it has none.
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
