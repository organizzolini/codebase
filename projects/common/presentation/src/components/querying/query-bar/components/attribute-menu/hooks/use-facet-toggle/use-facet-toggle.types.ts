import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { AttributeIndex, FacetStrip } from "../../attribute-menu.types";
import type { UseAttributePicksResult } from "../use-attribute-picks/use-attribute-picks.types";

// 🏷️ Types

/** Writes a facet's tick. */
export interface UseFacetToggleResult {
  toggleFacet: (
    index: AttributeIndex,
    query: QueryState,
    at: {
      path: readonly string[];
      strip: FacetStrip;
      toFacets: UseAttributePicksResult["toFacets"];
    },
  ) => QueryState;
}
