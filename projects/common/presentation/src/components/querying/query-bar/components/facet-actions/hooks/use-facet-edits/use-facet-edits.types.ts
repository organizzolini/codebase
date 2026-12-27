import type { QueryState } from "../../../../query-bar.types";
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
    place: FacetPlace & { toLevels: UseAttributePicksResult["toLevels"] },
  ) => QueryState;
  moveLevel: (
    query: QueryState,
    move: FacetPlace & {
      step: -1 | 1;
      toLevels: UseAttributePicksResult["toLevels"];
    },
  ) => QueryState;
  removeFacet: (
    index: AttributeIndex,
    query: QueryState,
    place: FacetPlace & {
      keepRequired: UseAttributePicksResult["keepRequired"];
      toLevels: UseAttributePicksResult["toLevels"];
    },
  ) => QueryState;
  reverseLevel: (query: QueryState, at: number) => QueryState;
  tidyFilters: (query: QueryState) => QueryState;
}
