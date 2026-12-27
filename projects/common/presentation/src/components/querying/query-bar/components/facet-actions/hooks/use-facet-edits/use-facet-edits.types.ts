import type { QueryState } from "../../../../query-bar.types";
import type { AttributeIndex } from "../../../attribute-menu/attribute-menu.types";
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
    place: FacetPlace,
  ) => QueryState;
  moveLevel: (
    query: QueryState,
    move: FacetPlace & { step: -1 | 1 },
  ) => QueryState;
  removeFacet: (
    index: AttributeIndex,
    query: QueryState,
    place: FacetPlace,
  ) => QueryState;
  reverseLevel: (query: QueryState, at: number) => QueryState;
  tidyFilters: (query: QueryState) => QueryState;
}
