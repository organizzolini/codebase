import { listHoldingCounts } from "../../../../../../../../../layouts/components/layout-calendar/components/layout-calendar-frame/components/calendar-year-grid/calendar-year-grid.utilities";
import { pruneOpenChildren } from "../../../../../calendar-providers/hooks/use-open-query/open-groups.utilities";
import { toGroupId } from "../../../../../calendar-providers/hooks/use-open-query/open-places.utilities";

import type { SortLevelInput } from "../../../../../../../../../../graphql/generated/operations";
import type {
  EventFilterGroupInput,
  EventGrouping,
  EventSpan,
  GroupBatchRead,
  GroupNodeRead,
  GroupPageRead,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type {
  GroupLevelsQuery,
  GroupLevelsStore,
  LoadedEvents,
} from "./calendar-group-tree.types";

// 🌎 Public Functions

/**
 * The store with a page of a group's events added: a later page follows the events kept; any other changes nothing.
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
 * The open groups whose places have events to draw, by the counts read: not an empty place, nor one a wider bar draws whole.
 */
export function dropEmptyPlaces(
  store: GroupLevelsStore,
  open: readonly string[],
  spans?: readonly EventSpan[],
): string[] {
  const known = indexNodes(store);
  const kept: string[] = [];

  for (const id of open) {
    const groupId = toGroupId(id);
    const place = id.slice(0, -groupId.length);
    const { dayCounts, spanCounts } = known.get(groupId) ?? {};

    if (place === "" || spanCounts === undefined) {
      kept.push(id);
      continue;
    }

    const held = listHoldingCounts(place, spanCounts, spans);
    // A month's own count is by month; a bar's is the last of those holding it.
    const own = countMonth(dayCounts, place) ?? held.pop() ?? 0;

    if (own > Math.max(0, ...held)) {
      kept.push(id);
    }
  }

  return kept;
}

/**
 * What a query has kept before its first answer.
 */
export function emptyStore(key: string): GroupLevelsStore {
  return { events: new Map(), key, levels: new Map() };
}

/**
 * Open groups needing a read: a last-level group's events, for each place it is open in; an unloaded other's level, once for all places.
 */
export function findMissing(
  store: GroupLevelsStore,
  open: readonly string[],
  levelCount?: number,
): { events: string[]; parents: string[] } {
  const known = indexNodes(store);
  const events: string[] = [];
  const parents = new Set<string>();

  for (const id of open.filter((asked) => !store.events.has(asked))) {
    const groupId = toGroupId(id);
    const node = known.get(groupId);

    if (node?.hasChildren ?? inferHasChildren(groupId, levelCount)) {
      if (!store.levels.has(groupId)) {
        parents.add(groupId);
      }
    } else {
      events.push(id);
    }
  }

  return { events, parents: [...parents] };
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
 * The store with the levels of every read made since added.
 */
export function mergeLevels(
  store: GroupLevelsStore,
  reads: readonly Pick<GroupBatchRead, "levels">[],
): GroupLevelsStore {
  let next = store;

  for (const { levels } of reads) {
    next = mergePages(next, levels);
  }

  return next;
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

/** The open ids a complete level still holds; a level with unread pages keeps its ids, which may sit on those. */
export function pruneOpenIds(
  open: ReadonlySet<string>,
  levels: GroupLevelsStore["levels"],
): string[] {
  let kept = [...open];

  for (const [parent, level] of levels) {
    if (level.page.total === level.nodes.length) {
      kept = pruneOpenChildren(
        kept,
        parent,
        level.nodes.map((node) => node.id),
      );
    }
  }

  return kept;
}

/**
 * What a layout's groups are read by: days, filter, grouping and sort, plus what each layout asks for.
 */
export function toGroupLevelsQuery(
  options: Readonly<{
    days: readonly [string, string];
    extras: GroupLevelsQuery["extras"];
    /** The filter as the API reads it: written by the caller, so its call stack is not under every read. */
    filter?: EventFilterGroupInput | null | undefined;
    grouping: EventGrouping;
    /** The top level's page, from 1; the first when absent. */
    page?: number | undefined;
    pageSize: number;
    select: GroupLevelsQuery["select"];
    sort: readonly SortLevelInput[] | undefined;
  }>,
): GroupLevelsQuery {
  return {
    days: options.days,
    extras: options.extras,
    filter: options.filter ?? null,
    grouping: options.grouping,
    page: options.page ?? 1,
    pageSize: options.pageSize,
    select: options.select,
    sort: options.sort?.length ? [...options.sort] : undefined,
  };
}

// 🔏 Private Functions

/**
 * How many of a group's events a month holds; undefined for a place that is no month.
 */
function countMonth(
  counts: GroupNodeRead["dayCounts"],
  place: string,
): number | undefined {
  for (const { count, day } of counts ?? []) {
    if (day === place) {
      return count;
    }
  }

  return /^\d/u.test(place) ? 0 : undefined;
}

/**
 * Every group read, by its id.
 */
function indexNodes(store: GroupLevelsStore): Map<string, GroupNodeRead> {
  const known = new Map<string, GroupNodeRead>();

  for (const level of store.levels.values()) {
    for (const node of level.nodes) {
      known.set(node.id, node);
    }
  }

  return known;
}

/**
 * Infers whether an unseen open group id can open further levels.
 */
function inferHasChildren(id: string, levelCount = 0): boolean {
  const named = id.split("/").length - 1;

  return levelCount === 0 || named < levelCount;
}
