import type { QueryState } from "../../../../query-bar.types";
import type { AttributeIndex } from "../../attribute-menu.types";
import type { UseAttributePicksResult } from "../use-attribute-picks/use-attribute-picks.types";

// 🏷️ Types

/** Writes a facet's tick. */
export interface UseFacetToggleResult {
  toggleFacet: (
    index: AttributeIndex,
    query: QueryState,
    at: {
      path: readonly string[];
      strip: "group" | "sort";
      toFacets: UseAttributePicksResult["toFacets"];
    },
  ) => QueryState;
}
