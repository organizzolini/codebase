import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { AttributeIndex } from "../../../attribute-menu/attribute-menu.types";
import type { UseAttributePicksResult } from "../../../attribute-menu/hooks/use-attribute-picks/use-attribute-picks.types";
import type { FacetPlace } from "../../facet-actions.types";

// 🏷️ Types

/** The edits a facet offers. */
export interface UseFacetEditsResult {
  dropStanding: (options: AttributeIndex, query: QueryState) => QueryState;
  joinWithOr: (
    query: QueryState,
    at: number,
  ) => { either: string; query: QueryState };
  keepOnly: (
    index: AttributeIndex,
    query: QueryState,
    place: FacetPlace & { toFacets: UseAttributePicksResult["toFacets"] },
  ) => QueryState;
  moveFacet: (
    query: QueryState,
    move: FacetPlace & {
      step: -1 | 1;
      toFacets: UseAttributePicksResult["toFacets"];
    },
  ) => QueryState;
  removeFacet: (
    index: AttributeIndex,
    query: QueryState,
    place: FacetPlace & {
      keepRequired: UseAttributePicksResult["keepRequired"];
      toFacets: UseAttributePicksResult["toFacets"];
    },
  ) => QueryState;
  reverseFacet: (query: QueryState, at: number) => QueryState;
  tidyFilters: (query: QueryState) => QueryState;
}
