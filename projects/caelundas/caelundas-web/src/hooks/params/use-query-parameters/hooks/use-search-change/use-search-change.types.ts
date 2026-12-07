import type { QueryParameters } from "../../use-query-parameters.types";

// 🏷️ Types

/**
 * The writer that lays a change over the link's search.
 */
export interface UseSearchChangeResult {
  /** A search updater writing a change over the previous link. */
  mergeSearch: (
    change: Readonly<Partial<QueryParameters>>,
  ) => (previous: QueryParameters) => QueryParameters;
}
