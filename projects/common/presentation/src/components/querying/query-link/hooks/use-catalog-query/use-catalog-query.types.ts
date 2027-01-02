import type { QueryState } from "../../components/query-language/query-language.types";
import type { QueryKey } from "@tanstack/react-query";

// 🏷️ Types

/** How an app reads its attributes and makes a catalog. */
export interface CatalogQueryOptions<TRead, TCatalog> {
  queryFn: (context: Readonly<{ signal: AbortSignal }>) => Promise<TRead>;
  queryKey: QueryKey;
  select: (read: TRead) => TCatalog;
}

/** The read, and what stands in for its answer until it comes. */
export interface UseCatalogQueryOptions<TRead, TCatalog> {
  /** An answer with no attributes. */
  empty: TRead;
  options: CatalogQueryOptions<TRead, TCatalog>;
  /** The link's query, which the catalog must name meanwhile. */
  query: Partial<QueryState>;
}
