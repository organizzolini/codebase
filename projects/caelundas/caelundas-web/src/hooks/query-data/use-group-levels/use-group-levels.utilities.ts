import { DEFAULT_PAGE_SIZE } from "../../../components/querying/query-bar/components/page-strip/page-strip.constants";
import {
  toEventFilterInput,
  toEventGroupingInput,
  toEventSelectInput,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.utilities";

import { TOP_LEVEL } from "./use-group-levels.constants";

import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  EventsReadQuery,
  GroupNodeRead,
  GroupPageRead,
  LoadedGroup,
  PageData,
  PageQuery,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type {
  GroupLevelsQuery,
  GroupLevelsStore,
  LoadedEvents,
  LoadedLevel,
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
 * A thrown value as an error.
 */
export function toError(reason: unknown): Error {
  return reason instanceof Error ? reason : new Error(String(reason));
}

/**
 * What a layout's groups are read by: the days, filter, grouping, sort without a metric sort, the columns counted, the select, top page.
 */
export function toGroupLevelsQuery(
  options: Readonly<{
    columns: readonly { id: string }[];
    days: readonly [string, string];
    filter?: EventFilterQuery | undefined;
    grouping: readonly EventGroupLevelInput[];
    isColored: boolean;
    page?: PageQuery | undefined;
    selected?: readonly string[] | undefined;
    sort: readonly QuerySortLevel[] | undefined;
  }>,
): GroupLevelsQuery {
  const sort = toGroupSort(options.sort);

  return {
    days: options.days,
    disabled: options.grouping.length === 0,
    extras: { columns: toColumnIds(options.columns) },
    filter: toEventFilterInput(options.filter),
    grouping: toEventGroupingInput(options.grouping),
    // The first page by default, so a page strip that arrives later does not make it another read.
    page: options.page?.page ?? 1,
    pageSize: options.page?.limit ?? DEFAULT_PAGE_SIZE,
    select: toEventSelectInput(options.selected, options.isColored),
    sort: sort.length > 0 ? sort : undefined,
  };
}

/**
 * The sorts without a metric sort: the API orders groups by a metric only on the metric layouts.
 */
export function toGroupSort(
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
 * The ids of the columns, in order.
 */
function toColumnIds(columns: readonly { id: string }[]): string[] {
  const ids: string[] = [];

  for (const column of columns) {
    ids.push(column.id);
  }

  return ids;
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
