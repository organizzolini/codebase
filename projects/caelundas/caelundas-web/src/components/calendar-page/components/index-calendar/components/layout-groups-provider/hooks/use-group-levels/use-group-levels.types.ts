import type {
  LoadedGroup,
  PageData,
} from "../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * What the open groups' state needs of a group a layout draws.
 */
export interface RegisteredGroup {
  children: null | readonly RegisteredGroup[];
  id: string;
  level: number;
}

/**
 * The load's tree, levels read since, and actions to read more.
 */
export interface UseGroupLevelsResult {
  /** The error of a read that failed, until it is sent again. */
  error: Error | null;
  /** Reads every level beneath the top at once; resolves to opened ids. */
  expandAll: (depth: number, signal: AbortSignal) => Promise<string[]>;
  /** The parents whose read failed and is not being retried. */
  failed: ReadonlySet<string>;
  /** The top level with the levels loaded beneath it; null without a tree. */
  groups: LoadedGroup[] | null;
  /** Reads the next page of the groups beneath a parent, the empty id for the top. */
  loadMore: (parent: string) => void;
  /** Reads the next page of a group's events and appends it to the ones kept. */
  loadMoreEvents: (parent: string) => void;
  /** Where each loaded level sits among its pages, by its parent's id: the empty id is the top level. */
  pages: ReadonlyMap<string, PageData>;
  /** Reads again what failed for the parents still open. */
  retry: () => void;
}
