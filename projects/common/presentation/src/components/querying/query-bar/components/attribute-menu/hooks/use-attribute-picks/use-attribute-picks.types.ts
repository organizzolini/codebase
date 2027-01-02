import type {
  QueryFilterRule,
  QuerySortFacet,
  QueryState,
} from "../../../../../query-link/components/query-language/query-language.types";
import type {
  AttributeIndex,
  AttributePick,
  AttributeStrip,
  FacetStrip,
} from "../../attribute-menu.types";

// 🏷️ Types

/** What the query has picked. */
export interface UseAttributePicksResult {
  keepRequired: (
    next: readonly QueryFilterRule[],
    previous: readonly QueryFilterRule[],
    required: ReadonlySet<QueryFilterRule>,
  ) => readonly QueryFilterRule[];
  pickedSlugs: (
    index: AttributeIndex,
    query: QueryState,
    within: { either?: string | undefined; strip: AttributeStrip },
  ) => ReadonlySet<string>;
  toFacets: (
    options: QueryState,
    strip: FacetStrip,
  ) => readonly QuerySortFacet[];
  toggleFilter: (
    index: AttributeIndex,
    query: QueryState,
    pick: Readonly<AttributePick>,
  ) => QueryState;
  toPlaces: (
    index: AttributeIndex,
    query: QueryState,
    strip: AttributeStrip,
  ) => ReadonlyMap<string, number>;
  toWrittenQuery: (
    query: QueryState,
    write: {
      isRequired: boolean;
      next: QueryFilterRule | undefined;
      rule: QueryFilterRule | undefined;
    },
  ) => QueryState;
}
