import type { UseGroupLevelStoreResult } from "../../../use-group-level-store/use-group-level-store.types";

// 🏷️ Types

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
  read: FailedRead | undefined;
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
 * What the failure follows: the latest render.
 */
export type UseGroupLevelFailureOptions = Pick<
  UseGroupLevelStoreResult,
  "latest"
>;

/**
 * The failure the levels hold, and its noting, ending and retry.
 */
export interface UseGroupLevelFailureResult {
  /** Ends the failure the parents' answer covers, for the query asked. */
  clear: (asked: string, parents: readonly string[]) => void;
  /** Notes that a read of these parents failed. */
  fail: (
    reason: unknown,
    parents?: readonly string[],
    read?: FailedRead,
  ) => void;
  /** The failure held, if any. */
  failure: GroupLevelFailure | null;
  /** Reads again what failed, for the parents still open, and names them. */
  retry: (reads: GroupLevelRetries) => string[];
}
