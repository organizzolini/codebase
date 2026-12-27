import type {
  QueryFilterRule,
  QuerySortLevel,
  QueryState,
} from "../../../../query-bar.types";
import type {
  AttributeIndex,
  AttributePick,
  AttributeStrip,
} from "../../attribute-menu.types";

// 🏷️ Types

/** What the query has picked. */
export interface UseAttributePicksResult {
  pickedSlugs: (
    index: AttributeIndex,
    query: QueryState,
    within: { either?: string | undefined; strip: AttributeStrip },
  ) => ReadonlySet<string>;
  toggleFilter: (
    index: AttributeIndex,
    query: QueryState,
    pick: Readonly<AttributePick>,
  ) => QueryState;
  toLevels: (
    options: QueryState,
    strip: "group" | "sort",
  ) => readonly QuerySortLevel[];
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
