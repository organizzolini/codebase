import type { UseGroupLevelStoreResult } from "../use-group-level-store/use-group-level-store.types";

// 🏷️ Types

/**
 * The parents a failed read named, and what it asked.
 */
export interface FailedParents {
  parents: readonly string[];
  read?: FailedRead;
}

/**
 * The read that failed, and what it asked.
 */
export type FailedRead =
  | { depth: number; kind: "levels"; page: number }
  | {
      events: readonly string[];
      kind: "open";
      parents: readonly string[];
    }
  | { kind: "events" | "page" };

/**
 * A failed read: its query, parents and error.
 */
export interface GroupLevelFailure {
  error: Error;
  key: string;
  parents: readonly string[];
  read?: FailedRead;
}

/**
 * The reads a retry may ask again.
 */
export interface GroupLevelRetries {
  loadMore: (parent: string) => Promise<void>;
  loadMoreEvents: (parent: string) => Promise<void>;
  readOpen: (
    options: Readonly<{
      events: readonly string[];
      parents: readonly string[];
    }>,
  ) => Promise<void>;
  readParents: (
    parents: readonly string[],
    depth: number,
    page: number,
  ) => Promise<unknown>;
}

/**
 * A query's failure and the parents whose read failed for it.
 */
export interface KeptFailure {
  failed: ReadonlySet<string>;
  failure: GroupLevelFailure | null;
  key: string;
}

/**
 * What the failure follows: the query drawn, and the latest render.
 */
export type UseGroupLevelFailureOptions = Pick<
  UseGroupLevelStoreResult,
  "key" | "latest"
>;

/**
 * Failure state and its operations: fail, clear, forget and retry.
 */
export interface UseGroupLevelFailureResult {
  /** Ends the failure the parents' answer covers, for the query asked. */
  clear: (asked: string, parents: readonly string[]) => void;
  /** Notes that a read of these parents failed. */
  fail: (asked: string, reason: unknown, failed: FailedParents) => void;
  /** The parents whose last read failed and is not being retried, for the query drawn. */
  failed: ReadonlySet<string>;
  /** The failure held, if any. */
  failure: GroupLevelFailure | null;
  /** Forgets the failure of parents about to be read again, for the query asked. */
  forgetFailed: (asked: string, parents: readonly string[]) => void;
  /** Reads again what failed, for the parents still open, and names them. */
  retry: (reads: GroupLevelRetries) => string[];
}
