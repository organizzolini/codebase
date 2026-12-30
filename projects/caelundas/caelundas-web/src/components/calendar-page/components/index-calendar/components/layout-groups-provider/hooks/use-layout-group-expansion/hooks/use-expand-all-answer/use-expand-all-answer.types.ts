import type { UseGroupFacetsResult } from "../../../use-group-facets/use-group-facets.types";
import type { ExpansionRequest } from "../../use-layout-group-expansion.types";

// 🏷️ Types

/**
 * What answers an Expand all: ask, facet count, read, open callback.
 */
export interface UseExpandAllAnswerProperties {
  /** Reads every facet beneath a parent, and answers the ids it opened. */
  expandAll: UseGroupFacetsResult["expandAll"];
  /** The last Expand all asked for; none before the first. */
  expansion: ExpansionRequest | null;
  /** How many facets the grouping makes. */
  facetCount: number;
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
