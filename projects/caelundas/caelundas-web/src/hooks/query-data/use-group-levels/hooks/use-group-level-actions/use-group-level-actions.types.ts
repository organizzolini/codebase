// 🏷️ Types

/**
 * What a layout can ask of the levels, and what went wrong.
 */
export interface UseGroupLevelActionsResult {
  /** The error of the last read that failed, cleared when the query changes. */
  error: Error | null;
  /** Reads every level beneath a parent, the empty id for the top, in one request; resolves to the ids of the groups it opened. */
  expandAll: (parent: string, depth: number) => Promise<string[]>;
  /** Notes that a read failed. */
  fail: (reason: unknown) => void;
  /** Reads the next page of the groups beneath a parent. */
  loadMore: (parent: string) => Promise<void>;
  /** Reads the next page of a group's events. */
  loadMoreEvents: (parent: string) => Promise<void>;
}
