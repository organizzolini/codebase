import type { QueryCatalog } from "@codebase/presentation";

// 🏷️ Types

/** The catalog with its loaded filters, and what loads a group's. */
export interface UseGroupFiltersResult {
  /** The catalog, each group asked for holding its filters. */
  catalog: QueryCatalog;
  /** Reads the filters of a group, by its slug. */
  loadFilters: (group: string) => void;
}
