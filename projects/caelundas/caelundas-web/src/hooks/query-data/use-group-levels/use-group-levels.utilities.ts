import {
  emptyStore,
  mergeEvents,
  mergePages,
} from "../../../components/querying/query-bar/components/query-data/components/data-group-tree/calendar-group-store.utilities";
import { TOP_LEVEL } from "../../../components/querying/query-bar/components/query-data/components/data-group-tree/calendar-group-tree.constants";

import type {
  GroupNodeRead,
  GroupPageRead,
  LoadedGroup,
  PageData,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type {
  GroupLevelsStore,
  GroupTree,
  LoadedEvents,
  LoadedLevel,
} from "../../../components/querying/query-bar/components/query-data/components/data-group-tree/calendar-group-tree.types";
import type { KeptStore, RegisteredGroup } from "./use-group-levels.types";

// 🌎 Public Functions

/**
 * The depth that opens every level beneath a parent down to the first events of the last. The empty id is the top level.
 */
export function expandDepth(levelCount: number, parentId: string): number {
  return levelCount - countLevels(parentId) + 1;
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

// 🔏 Private Functions

/**
 * How many levels an id names: one for each `/<n>:` segment.
 */
function countLevels(id: string): number {
  return id.match(/\/\d+:/gu)?.length ?? 0;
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
