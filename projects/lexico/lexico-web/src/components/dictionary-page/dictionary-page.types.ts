import type {
  AttributesQuery,
  DictionaryLemmasQuery,
} from "../../graphql/generated/operations";
import type {
  AttributeCatalog,
  QuerySearchWay,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** Everything a query can name, as the API lists it. */
export type ApiAttributes = AttributesQuery["attributes"];

/** One lemma as the API lists it. */
export type ApiLemma =
  DictionaryLemmasQuery["dictionaryLemmas"]["lemmas"][number];

/** The query options of the query bar's catalog. */
export interface CatalogOptions {
  queryFn: (
    context: Readonly<{ signal: AbortSignal }>,
  ) => Promise<ApiAttributes>;
  queryKey: readonly string[];
  select: (api: ApiAttributes) => DictionaryCatalog;
}

/** The query bar's catalog, knowing the dictionary's default columns. */
export interface DictionaryCatalog extends AttributeCatalog {
  /** What a query that names no selection selects. */
  defaultSelecting: NonNullable<QueryState["selecting"]>;
  /** What the search box searches. */
  search: readonly QuerySearchWay[];
}
