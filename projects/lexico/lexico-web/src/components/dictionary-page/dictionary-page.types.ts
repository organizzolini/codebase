import type {
  AttributesQuery,
  DictionaryLemmasQuery,
} from "../../graphql/generated/operations";
import type { QueryCatalog } from "@codebase/presentation";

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
  select: (api: ApiAttributes) => QueryCatalog;
}
