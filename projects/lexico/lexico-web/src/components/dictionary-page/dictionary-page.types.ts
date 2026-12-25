import type {
  DictionaryCatalogQuery,
  DictionaryLemmasQuery,
} from "../../graphql/generated/operations";
import type { QueryCatalog } from "@codebase/presentation";

// 🏷️ Types

/** One lemma as the API lists it. */
export type ApiLemma =
  DictionaryLemmasQuery["dictionaryLemmas"]["lemmas"][number];

/** The query options of the query bar's catalog. */
export interface CatalogOptions {
  queryFn: (
    context: Readonly<{ signal: AbortSignal }>,
  ) => Promise<DictionaryCatalogQuery["dictionaryCatalog"]>;
  queryKey: readonly string[];
  select: (
    catalog: DictionaryCatalogQuery["dictionaryCatalog"],
  ) => QueryCatalog;
}
