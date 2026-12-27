import type {
  QueryFilterRule,
  QuerySortLevel,
  QueryState,
} from "../../../../query-bar.types";
import type {
  AttributeIndex,
  AttributeStrip,
} from "../../attribute-menu.types";

// 🏷️ Types

/** DOCT:use-attribute-picks */
export interface UseAttributePicksResult {
  pickedSlugs: (
    index: AttributeIndex,
    query: QueryState,
    options2: { either?: string | undefined; strip: AttributeStrip },
  ) => ReadonlySet<string>;
  toLevels: (
    options: QueryState,
    strip: "group" | "sort",
  ) => readonly QuerySortLevel[];
  toPlaces: (
    index: AttributeIndex,
    query: QueryState,
    strip: AttributeStrip,
  ) => ReadonlyMap<string, number>;
  readRules: (
    options: AttributeIndex,
    rules: readonly QueryFilterRule[],
  ) => {
    required: ReadonlySet<QueryFilterRule>;
    ticks: ReadonlyMap<QueryFilterRule, readonly string[]>;
  };
}
