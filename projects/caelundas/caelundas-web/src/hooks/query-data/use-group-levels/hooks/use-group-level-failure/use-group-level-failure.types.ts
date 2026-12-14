import type { UseGroupLevelStoreResult } from "../use-group-level-store/use-group-level-store.types";

// 🏷️ Types

/**
 * The read that failed, and what it asked.
 */
export type FailedRead =
  | { depth: number; kind: "levels" }
  | { kind: "events" | "page" };

/**
 * A read that failed, the query it was of, and its group.
 */
export interface GroupLevelFailure {
  error: Error;
  key: string;
  parent: string | undefined;
  read: FailedRead | undefined;
}

/**
 * The reads a retry may ask again.
 */
export interface GroupLevelRetries {
  expandAll: (parent: string, depth: number) => Promise<unknown>;
  loadMore: (parent: string) => Promise<void>;
  loadMoreEvents: (parent: string) => Promise<void>;
}

/**
 * What the failure follows: the latest render.
 */
export type UseGroupLevelFailureOptions = Pick<
  UseGroupLevelStoreResult,
  "latest"
>;

/**
 * The failure the levels hold and how it is noted, ended or retried.
 */
export interface UseGroupLevelFailureResult {
  /** Ends a parent's failure for the query asked. */
  clear: (asked: string, parent: string) => void;
  /** Notes that a read failed. */
  fail: (reason: unknown, parent?: string, read?: FailedRead) => void;
  /** The failure held, if any. */
  failure: GroupLevelFailure | null;
  /** Reads again what failed; drops its failure if closed. */
  retry: (
    open: ReadonlySet<string>,
    reads: GroupLevelRetries,
  ) => string | undefined;
}
