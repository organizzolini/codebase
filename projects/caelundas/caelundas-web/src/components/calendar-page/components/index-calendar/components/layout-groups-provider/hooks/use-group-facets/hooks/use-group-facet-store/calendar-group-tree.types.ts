import type {
  EventsReadQuery,
  GroupExtras,
  GroupNodeRead,
  LoadedGroup,
  PageData,
} from "../../../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * What a read of the group tree is by.
 */
export type GroupFacetsQuery = EventsReadQuery & {
  extras?: GroupExtras | undefined;
  /** What open groups' events are read by, where not as the groups. */
  leaf?: Pick<EventsReadQuery, "filter">;
  /** The page of the top facet to read, from 1; the first when absent. */
  page?: number | undefined;
  /** The rows a page holds, for groups and events alike; the page strip's default when absent. */
  pageSize?: number | undefined;
};

/**
 * Every answer kept for one query: facets by parent, events by group.
 */
export interface GroupFacetsStore {
  events: ReadonlyMap<string, LoadedEvents>;
  facets: ReadonlyMap<string, LoadedFacet>;
  key: string;
}

/**
 * The groups one load read, and the query it read them by.
 */
export interface GroupTree {
  query: GroupFacetsQuery;
  /**
   * Keyed by the query, as a layout's own is.
   */
  store: GroupFacetsStore;
}

/**
 * How a load reads its tree.
 */
export interface GroupTreeOptions {
  /**
   * Reads the top facet to its last page rather than one.
   */
  isEveryPage: boolean;
  /**
   * Once aborted, the read rejects and sends no more requests.
   */
  signal?: AbortSignal | undefined;
}

/**
 * A tree's query, and the options it is read by.
 */
export interface GroupTreePlan {
  options: GroupTreeOptions;
  query: GroupFacetsQuery;
}

/**
 * A group's first page of events as kept.
 */
export type LoadedEvents = NonNullable<LoadedGroup["events"]>;

/**
 * The groups loaded beneath a parent, and their pages.
 */
export interface LoadedFacet {
  nodes: readonly GroupNodeRead[];
  page: PageData;
}
