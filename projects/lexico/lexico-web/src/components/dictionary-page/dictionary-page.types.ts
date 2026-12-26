import type {
  AttributesQuery,
  DictionaryLemmasQuery,
} from "../../graphql/generated/operations";
import type { QueryCatalog, QueryState } from "@codebase/presentation";

// 🏷️ Types

/** One root, attribute or value, as the API lists it. */
export type ApiAttribute = ApiAttributes["attributes"][number];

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
export interface DictionaryCatalog extends QueryCatalog {
  /** What a query that names no selection selects. */
  defaultSelecting: NonNullable<QueryState["selecting"]>;
}
