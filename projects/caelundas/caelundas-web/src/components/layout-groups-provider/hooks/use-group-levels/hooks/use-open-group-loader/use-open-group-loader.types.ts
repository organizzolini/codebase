import type { GroupLevelReaders } from "../../use-group-levels.types";
import type { UseGroupLevelActionsResult } from "../use-group-level-actions/use-group-level-actions.types";
import type { UseGroupLevelStoreResult } from "../use-group-level-store/use-group-level-store.types";

// 🏷️ Types

/**
 * What the loader has asked of one query.
 */
export interface Asked {
  claimed: Set<string>;
  gate: Gate;
  key: string;
}

/**
 * The events reads in flight, and those waiting for one to end.
 */
export interface Gate {
  active: number;
  waiting: (() => void)[];
}

/**
 * What the loader reads with, and what it reads for.
 */
export interface OpenGroupLoaderInput {
  clear: UseGroupLevelActionsResult["clear"];
  fail: UseGroupLevelActionsResult["fail"];
  held: UseGroupLevelStoreResult;
  readers: GroupLevelReaders;
}

/**
 * What useOpenGroupLoader returns.
 */
export interface UseOpenGroupLoaderResult {
  /** Always absent: the hook only acts, so it has nothing to read. */
  nothing?: never;
  // TODO: Declare what the hook returns.
}
