import { toEventGroupingInput } from "../../../../../../../../../calendar-frame/events-api.utilities";
import { METRIC_SORT_PATTERN } from "../../../../../../../../../query-bar/query-string.constants";
import { pruneOpenChildren } from "../../../../../calendar-providers/hooks/use-open-query/open-groups.utilities";

import type { SortLevelInput } from "../../../../../../../../../../graphql/generated/operations";
import type {
  EventFilterGroupInput,
  EventGroupLevelInput,
  EventsReadQuery,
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
 * Open groups needing a read: a last-level group wants its events at once; an unloaded other is asked as a parent.
 */
export function findMissing(
  store: GroupLevelsStore,
  open: readonly string[],
  scope:
    | number
    | Readonly<{
        groupableParents?: readonly string[] | undefined;
        levelCount?: number | undefined;
      }> = 0,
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
      known.get(id) ?? inferHasChildren(id, scope),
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
 * What a layout's groups are read by: days, filter, grouping and sort without a metric sort, plus what each layout asks for.
 */
export function toGroupLevelsQuery(
  options: Readonly<{
    days: readonly [string, string];
    extras: GroupLevelsQuery["extras"];
    /** The filter as the API reads it: written by the caller, so its call stack is not under every read. */
    filter?: EventFilterGroupInput | null | undefined;
    /** Groupable parent tag keys for scoping default all-tags levels. */
    groupableParents?: readonly string[] | undefined;
    grouping: readonly EventGroupLevelInput[];
    /** The top level's page, from 1; the first when absent. */
    page?: number | undefined;
    pageSize: number;
    select: GroupLevelsQuery["select"];
    sort: readonly SortLevelInput[] | undefined;
  }>,
): GroupLevelsQuery {
  const sort = toGroupSort(options.sort);

  return {
    days: options.days,
    extras: options.extras,
    filter: options.filter ?? null,
    ...(options.groupableParents === undefined
      ? {}
      : { groupableParents: [...options.groupableParents] }),
    grouping: toEventGroupingInput(options.grouping),
    page: options.page ?? 1,
    pageSize: options.pageSize,
    select: options.select,
    sort: sort.length > 0 ? sort : undefined,
  };
}

// 🔏 Private Functions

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
 * Infers whether an unseen open group id can open further levels.
 */
function inferHasChildren(
  id: string,
  scope:
    | number
    | Readonly<{
        groupableParents?: readonly string[] | undefined;
        levelCount?: number | undefined;
      }>,
): boolean {
  const { groupableParents, levelCount = 0 } =
    typeof scope === "number" ? { levelCount: scope } : scope;
  const named = id.split("/").length - 1;

  if (levelCount > 0 && named >= levelCount) {
    return false;
  }

  if (groupableParents === undefined) {
    return true;
  }

  const key = id.slice(id.lastIndexOf(":") + 1);

  return key !== "" && groupableParents.includes(key);
}

/**
 * The sorts without a metric sort: the API orders groups by a metric only on the metric layouts.
 */
function toGroupSort(
  sort: readonly SortLevelInput[] | undefined,
): SortLevelInput[] {
  const levels: SortLevelInput[] = [];

  for (const level of sort ?? []) {
    if (!METRIC_SORT_PATTERN.test(level.field)) {
      levels.push(level);
    }
  }

  return levels;
}
