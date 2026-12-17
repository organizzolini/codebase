import type {
  EventsReadQuery,
  GroupExtras,
  GroupNodeRead,
  GroupPageRead,
  LoadedGroup,
  PageData,
} from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { GroupTree } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-groups.types";

// 🏷️ Types

/**
 * What a read of the API gives.
 */
export interface GroupLevelReaders {
  /** Reads one page of a group's events, the first unless told, and keeps it. */
  readEvents: (parent: string, page?: number) => Promise<void>;
  /** Reads the groups beneath parents, the top level for none, keeps the pages and drops the open ids they no longer hold. */
  readLevels: (
    options: Readonly<{ depth: number; page: number; parents: string[] }>,
  ) => Promise<GroupPageRead[]>;
}

/**
 * What readers need of the latest render, kept in a ref.
 */
export interface GroupLevelsLatest {
  /** Names the tree drawn, so a read of a tree left is told apart. */
  key: string;
  onOpenChange: ((open: string[]) => void) | undefined;
  open: string[];
  store: GroupLevelsStore;
  /** The tree the load read; none for a layout it read none for. */
  tree: GroupTree | null;
}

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
 * What a hook keeps of a tree: its levels and events, and which tree it started from.
 */
export interface KeptStore {
  /** Counts the trees the hook has started from, which tells one tree from another of the same query. */
  serial: number;
  store: GroupLevelsStore;
  tree: GroupTree | null;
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
 * What the open groups' state needs of a group a layout draws.
 */
export interface RegisteredGroup {
  children: null | readonly RegisteredGroup[];
  id: string;
  level: number;
}

/**
 * The groups of the tree the load read, with the levels read since, and what a layout needs to read more.
 */
export interface UseGroupLevelsResult {
  /** The error of the last read that failed, cleared when the tree changes. */
  error: Error | null;
  /** Reads every level beneath a parent at once; resolves to opened ids. */
  expandAll: (parent: string, depth: number) => Promise<string[]>;
  /** The top level with the levels loaded beneath it; null without a tree. */
  groups: LoadedGroup[] | null;
  /** Reads the next page of the groups beneath a parent, the empty id for the top. */
  loadMore: (parent: string) => Promise<void>;
  /** Reads the next page of a group's events and appends it to the ones kept. */
  loadMoreEvents: (parent: string) => Promise<void>;
  /** Where each loaded level sits among its pages, by its parent's id: the empty id is the top level. */
  pages: ReadonlyMap<string, PageData>;
  /** Reads again what failed for the parents still open in the latest render, and names them. */
  retry: () => string[];
}
