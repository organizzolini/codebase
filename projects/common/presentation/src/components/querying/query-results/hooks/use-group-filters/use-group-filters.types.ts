import type {
  QueryCatalog,
  QueryCatalogOption,
} from "../../../query-bar/query-bar.types";

// 🏷️ Types

/** What the groups asked for have given so far. */
export interface GroupFiltersState {
  failures: Readonly<Record<string, Error>>;
  filters: Readonly<Record<string, readonly QueryCatalogOption[]>>;
}

/** A group asked, or what its read gave or threw. */
export interface GroupFiltersStep {
  group: string;
  options?: readonly QueryCatalogOption[];
  thrown?: unknown;
}

/** The catalog with its loaded options, and what loads a group's. */
export interface UseGroupFiltersResult<TCatalog extends QueryCatalog> {
  /** The catalog, each group asked for holding its options. */
  catalog: TCatalog;
  /** Why a group's options could not be read, by group slug. */
  failures: Readonly<Record<string, Error>>;
  /** Reads the options of a group, by its slug. */
  loadFilters: (group: string) => void;
}
