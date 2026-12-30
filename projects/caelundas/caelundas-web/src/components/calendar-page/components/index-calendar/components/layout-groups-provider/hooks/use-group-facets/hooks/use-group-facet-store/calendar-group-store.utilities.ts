import {
  listHoldingCounts,
  toGroupId,
} from "../../../../../calendar-providers/hooks/use-open-query/open-places.utilities";

import type { SortingFacetInput } from "../../../../../../../../../../graphql/generated/operations";
import type {
  EventSpan,
  FacetsGrouping,
  GroupNodeRead,
  GroupPageRead,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type {
  GroupFacetsQuery,
  GroupFacetsStore,
  LoadedEvents,
} from "./calendar-group-tree.types";
import type { QueryFilterNode } from "@codebase/presentation";

// 🌎 Public Functions

/**
 * The store with a page of a group's events added: a later page follows the events kept; any other changes nothing.
 */
export function applyEvents(
  previous: GroupFacetsStore,
  key: string,
  entry: Readonly<{ parent: string; read: LoadedEvents }>,
): GroupFacetsStore {
  return mergeEvents(previous.key === key ? previous : emptyStore(key), entry);
}

/**
 * The store with pages added, on a store of the same query: a store of an earlier query starts over.
 */
export function applyPages(
  previous: GroupFacetsStore,
  key: string,
  pages: readonly GroupPageRead[],
): GroupFacetsStore {
  return mergePages(previous.key === key ? previous : emptyStore(key), pages);
}

/**
 * The open groups whose places have events to draw, by the counts read: not an empty place, nor one a wider bar draws whole.
 */
export function dropEmptyPlaces(
  store: GroupFacetsStore,
  open: readonly string[],
  spans?: readonly EventSpan[],
): string[] {
  // Nothing is counted when no span was asked.
  if (spans === undefined) {
    return [...open];
  }

  const known = indexNodes(store);
  const kept: string[] = [];

  for (const id of open) {
    const groupId = toGroupId(id);
    const place = id.slice(0, -groupId.length);
    // A group not read yet counts none, so it waits for its facet, whose counts tell.
    const { periodCounts, spanCounts } = known.get(groupId) ?? {};
    const held = listHoldingCounts(place, spanCounts, spans);
    // A month's own count is by month; a bar's is the last of those holding it.
    const own = countMonth(periodCounts, place) ?? held.pop() ?? 0;

    if (place === "" || own > Math.max(0, ...held)) {
      kept.push(id);
    }
  }

  return kept;
}

/**
 * What a query has kept before its first answer.
 */
export function emptyStore(key: string): GroupFacetsStore {
  return { events: new Map(), facets: new Map(), key };
}

/**
 * Open groups needing a read: a last-facet group's events, for each place it is open in; an unloaded other's facet, once for all places.
 */
export function findMissing(
  store: GroupFacetsStore,
  open: readonly string[],
  facetCount?: number,
): { events: string[]; parents: string[] } {
  const known = indexNodes(store);
  const events: string[] = [];
  const parents = new Set<string>();

  for (const id of open.filter((asked) => !store.events.has(asked))) {
    const groupId = toGroupId(id);
    const node = known.get(groupId);

    if (node?.hasChildren ?? inferHasChildren(groupId, facetCount)) {
      if (!store.facets.has(groupId)) {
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
  base: GroupFacetsStore,
  entry: Readonly<{ parent: string; read: LoadedEvents }>,
): GroupFacetsStore {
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
 * The store with pages added: a later page of a facet follows those kept, an older one changes nothing, and events keep their groups.
 */
export function mergePages(
  store: GroupFacetsStore,
  pages: readonly GroupPageRead[],
): GroupFacetsStore {
  const events = new Map(store.events);
  const facets = new Map(store.facets);

  for (const read of pages) {
    const kept = facets.get(read.parent);

    // A page that is not newer than the last kept has nothing the facet lacks.
    if (kept === undefined) {
      facets.set(read.parent, { nodes: read.nodes, page: read.page });
    } else if (read.page.page > kept.page.page) {
      facets.set(read.parent, {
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

  return { ...store, events, facets };
}

/**
 * What a layout's groups are read by: days, filter, grouping and sort, plus what each layout asks for.
 */
export function toGroupFacetsQuery(
  options: Readonly<{
    days: readonly [string, string];
    extras: GroupFacetsQuery["extras"];
    /** The filter as the API reads it: written by the caller, so its call stack is not under every read. */
    filter?: null | QueryFilterNode | undefined;
    grouping: FacetsGrouping;
    /** The top facet's page, from 1; the first when absent. */
    page?: number | undefined;
    pageSize: number;
    select: GroupFacetsQuery["select"];
    sort: readonly SortingFacetInput[] | undefined;
  }>,
): GroupFacetsQuery {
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
  counts: GroupNodeRead["periodCounts"],
  place: string,
): number | undefined {
  for (const { count, period } of counts ?? []) {
    if (period === place) {
      return count;
    }
  }

  return /^\d/u.test(place) ? 0 : undefined;
}

/**
 * Every group read, by its id.
 */
function indexNodes(store: GroupFacetsStore): Map<string, GroupNodeRead> {
  const known = new Map<string, GroupNodeRead>();

  for (const facet of store.facets.values()) {
    for (const node of facet.nodes) {
      known.set(node.id, node);
    }
  }

  return known;
}

/**
 * Infers whether an unseen open group id can open further facets.
 */
function inferHasChildren(id: string, facetCount = 0): boolean {
  const named = id.split("/").length - 1;

  return facetCount === 0 || named < facetCount;
}
