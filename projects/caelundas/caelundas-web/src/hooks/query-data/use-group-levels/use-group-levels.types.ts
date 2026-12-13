import type {
  EventsReadQuery,
  GroupExtras,
  GroupNodeRead,
  LoadedGroup,
  PageData,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";

// 🏷️ Types

/**
 * What the readers need of the latest render, kept in a ref so a read in flight sees the query and open ids of the moment it ends.
 */
export interface GroupLevelsLatest {
  key: string;
  onOpenChange: ((open: string[]) => void) | undefined;
  open: string[];
  query: GroupLevelsQuery;
  store: GroupLevelsStore;
}

/**
 * What one read of the group tree is keyed by: a change to any of it reads again.
 */
export type GroupLevelsQuery = EventsReadQuery & {
  extras?: GroupExtras | undefined;
  /** The rows a page holds, for groups and events alike; the page strip's default when absent. */
  pageSize?: number | undefined;
};

/**
 * Every answer kept for one query: each level by its parent's id, the empty id at the top, and each group's events by its id.
 */
export interface GroupLevelsStore {
  events: ReadonlyMap<string, LoadedEvents>;
  key: string;
  levels: ReadonlyMap<string, LoadedLevel>;
}

/**
 * A group's first page of events as kept.
 */
export type LoadedEvents = NonNullable<LoadedGroup["events"]>;

/**
 * The groups loaded beneath one parent, and where they sit among its pages.
 */
export interface LoadedLevel {
  nodes: readonly GroupNodeRead[];
  page: PageData;
}

/**
 * The loaded group tree and what a layout needs to load more of it.
 */
export interface UseGroupLevelsResult {
  /** The error of the last read that failed, cleared when the query changes. */
  error: Error | null;
  /** Reads every level beneath a parent, the empty id for the top, down to the events of the last, in one request; resolves to the ids of the groups it opened. */
  expandAll: (parent: string, depth: number) => Promise<string[]>;
  /** The top level with the levels loaded beneath it; null until the top level loads. */
  groups: LoadedGroup[] | null;
  /** Whether the top level is still loading. */
  isLoading: boolean;
  /** Reads the next page of the groups beneath a parent, the empty id for the top. */
  loadMore: (parent: string) => Promise<void>;
  /** Where each loaded level sits among its pages, by its parent's id: the empty id is the top level. */
  pages: ReadonlyMap<string, PageData>;
}
