import type {
  EventsReadQuery,
  GroupExtras,
  GroupNodeRead,
  LoadedGroup,
  PageData,
} from "../data-api/events-api.types";

// 🏷️ Types

/**
 * What a read of the group tree is by.
 */
export type GroupLevelsQuery = EventsReadQuery & {
  extras?: GroupExtras | undefined;
  /** The page of the top level to read, from 1; the first when absent. */
  page?: number | undefined;
  /** The rows a page holds, for groups and events alike; the page strip's default when absent. */
  pageSize?: number | undefined;
};

/**
 * Every answer kept for one query: levels by parent, events by group.
 */
export interface GroupLevelsStore {
  events: ReadonlyMap<string, LoadedEvents>;
  key: string;
  levels: ReadonlyMap<string, LoadedLevel>;
}

/**
 * The groups one load read, and the query it read them by.
 */
export interface GroupTree {
  query: GroupLevelsQuery;
  /**
   * Keyed by the query, as a layout's own is.
   */
  store: GroupLevelsStore;
}

/**
 * Whether to follow every page, and the groups held open.
 */
export interface GroupTreeOptions {
  /**
   * Reads each list to its last page rather than its first.
   */
  isEveryPage: boolean;
  open: readonly string[];
}

/**
 * A tree's query, and the options it is read by.
 */
export interface GroupTreePlan {
  options: GroupTreeOptions;
  query: GroupLevelsQuery;
}

/**
 * What a tree read so far, and whether a read failed.
 */
export interface HeldTree {
  /**
   * Whether a read has failed, so the others stop.
   */
  isFailed: boolean;
  store: GroupLevelsStore;
}

/**
 * One request for the groups beneath parents, the top level for none.
 */
export interface LevelRead {
  page: number;
  parents: readonly string[];
}

/**
 * A group's first page of events as kept.
 */
export type LoadedEvents = NonNullable<LoadedGroup["events"]>;

/**
 * The groups loaded beneath a parent, and their pages.
 */
export interface LoadedLevel {
  nodes: readonly GroupNodeRead[];
  page: PageData;
}

/**
 * What a tree's open groups still lack of its store.
 */
export interface MissingReads {
  events: string[];
  isAny: boolean;
  parents: string[];
  top: boolean;
}
