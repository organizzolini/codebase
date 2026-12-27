import type {
  QueryCatalog,
  QueryCatalogOption,
  QueryFilterRule,
  QueryPickChanges,
  QuerySliceKey,
  QuerySortLevel,
  QueryState,
} from "../../../query-bar/query-bar.types";

// 🏷️ Types

/** The catalog's readings and writes. */
export interface UseQueryCatalogResult {
  countFilterNodes: (rules: readonly QueryFilterRule[]) => number;
  findOption: (
    options: readonly QueryCatalogOption[],
    slug: string,
  ) => QueryCatalogOption | undefined;
  listNamedAttributes: (
    value: QueryState,
    skipped?: readonly string[],
  ) => string[];
  listUnloaded: (catalog: QueryCatalog) => ReadonlySet<string>;
  nameOf: (options: readonly QueryCatalogOption[], slug: string) => string;
  noteFailures: (
    requested: Set<string>,
    before: readonly string[],
    after: readonly string[],
  ) => void;
  setSlice: <K extends QuerySliceKey>(
    value: QueryState,
    key: K,
    slice: QueryState[K],
  ) => QueryState;
  toChanges: (
    previous: readonly string[],
    next: readonly string[],
  ) => QueryPickChanges;
  toChosenBeside: (
    levels: readonly QuerySortLevel[],
    options1: QuerySortLevel,
    sets: readonly (readonly string[])[],
  ) => QuerySortLevel[] | undefined;
  toFilterLimitReason: (maximum: number) => string;
  toRankedQuery: (next: QueryState) => QueryState;
}
