import type { QueryCatalog } from "@codebase/presentation";

// 🏷️ Types

/** The catalog with its loaded filters, and what loads a group's. */
export interface UseGroupFiltersResult<TCatalog extends QueryCatalog> {
  /** The catalog, each group asked for holding its filters. */
  catalog: TCatalog;
  /** Why a group's filters could not be read, by group slug. */
  failures: Readonly<Record<string, Error>>;
  /** Reads the filters of a group, by its slug. */
  loadFilters: (group: string) => void;
}
