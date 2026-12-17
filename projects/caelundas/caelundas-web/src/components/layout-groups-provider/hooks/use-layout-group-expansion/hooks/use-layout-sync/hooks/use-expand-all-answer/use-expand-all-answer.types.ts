import type { UseGroupLevelsResult } from "../../../../../use-group-levels/use-group-levels.types";
import type { ExpansionRequest } from "../../../../use-layout-group-expansion.types";

// 🏷️ Types

/**
 * What answers an Expand all: ask, level count, read, open callback.
 */
export interface UseExpandAllAnswerProperties {
  /** Reads every level beneath a parent in one request, and answers the ids it opened. */
  expandAll: UseGroupLevelsResult["expandAll"];
  /** The last Expand all asked for; none before the first. */
  expansion: ExpansionRequest | null;
  /** How many levels the grouping makes. */
  levelCount: number;
  /** Opens the groups a read brought in, by their ids. */
  open: (ids: readonly string[]) => void;
}

/**
 * What useExpandAllAnswer returns.
 */
export interface UseExpandAllAnswerResult {
  /** Always absent: the hook only acts, so it has nothing to read. */
  nothing?: never;
  // TODO: Declare what the hook returns.
}
