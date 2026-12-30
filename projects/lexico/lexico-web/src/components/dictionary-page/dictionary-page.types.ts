import type {
  AttributesQuery,
  DictionaryLemmasQuery,
} from "../../graphql/generated/operations";
import type {
  QueryCatalog,
  QuerySearchWay,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** Everything a query can name, as the API lists it. */
export type ApiAttributes = AttributesQuery["attributes"];

/** One lemma as the API lists it. */
export type ApiLemma =
  DictionaryLemmasQuery["dictionaryLemmasByPath"][number]["lemmas"][number];

/** The query bar's catalog, knowing the dictionary's default columns. */
export interface DictionaryCatalog extends QueryCatalog {
  /** What a query that names no selection selects. */
  defaultSelecting: NonNullable<QueryState["selecting"]>;
  /** What the search box searches. */
  search: readonly QuerySearchWay[];
}
