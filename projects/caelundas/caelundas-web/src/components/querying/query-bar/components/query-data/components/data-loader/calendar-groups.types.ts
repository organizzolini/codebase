import type {
  GroupLevelsQuery,
  GroupLevelsStore,
} from "../../../../../../../hooks/query-data/use-group-levels/use-group-levels.types";

// 🏷️ Types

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
 * What a tree is read for: whether to follow every page, and the groups held open.
 */
export interface GroupTreeOptions {
  /**
   * Reads each list to its last page rather than its first.
   */
  isEveryPage: boolean;
  open: readonly string[];
}

/**
 * The tree a layout reads, and how: its query, and its options.
 */
export interface GroupTreePlan {
  options: GroupTreeOptions;
  query: GroupLevelsQuery;
}

/**
 * What a tree has yet to read, and what it read so far.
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
 * What a tree's open groups lack of its store: whether the top level, the parents to ask for, and the groups whose events to read.
 */
export interface MissingReads {
  events: string[];
  isAny: boolean;
  parents: string[];
  top: boolean;
}
