import type { QueryFacetModel } from "../../query-strip.types";

// 🏷️ Types

/** The facets, and where they are drawn. */
export interface UseRemovalFocusResult {
  /** Each facet, its removal remembered. */
  facets: readonly QueryFacetModel[];
  /** Marks the facets' container. */
  ref: (strip: HTMLDivElement | null) => void;
}
