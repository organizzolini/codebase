import type { ExpansionRequest } from "../../../../layouts/use-layout-group-expansion/use-layout-group-expansion.types";
import type { UseGroupLevelsResult } from "../../../../query-data/use-group-levels/use-group-levels.types";

// 🏷️ Types

/**
 * What answers an Expand all: the ask, how many levels the grouping makes, the read of every level beneath, and where the ids it opens go.
 */
export interface UseTableExpansionProperties {
  /** Reads every level beneath a parent in one request, and answers the ids it opened. */
  expandAll: UseGroupLevelsResult["expandAll"];
  /** The last Expand all asked for; none before the first. */
  expansion: ExpansionRequest | null;
  /** How many levels the grouping makes. */
  levelCount: number;
  /** Opens the groups a read brought in, by their ids. */
  open: (ids: readonly string[]) => void;
}
