import type {
  QueryCatalog,
  QueryFilterRule,
  QueryState,
} from "../../../query-bar/query-bar.types";
import type {
  QueryChosenDefaults,
  QueryUnknownSlug,
} from "../../query-link.types";

// 🏷️ Types

/** The query's slices. */
export interface UseQuerySlicesResult {
  canScore: (attributes: QueryCatalog["attributes"]) => boolean;
  findRequired: (
    rules: readonly QueryFilterRule[],
    catalog: QueryCatalog,
  ) => { only: Set<QueryFilterRule>; required: Set<QueryFilterRule> };
  findUnknownSlug: (
    catalog: QueryCatalog,
    value: QueryState,
  ) => QueryUnknownSlug | undefined;
  isRequiredRule: (rule: QueryFilterRule, options1: QueryCatalog) => boolean;
  keepRequired: (
    next: readonly QueryFilterRule[],
    previous: readonly QueryFilterRule[],
    required: ReadonlySet<QueryFilterRule>,
  ) => readonly QueryFilterRule[];
  toChosen: (
    next: QueryState,
    previous: QueryState,
    defaults: Readonly<QueryChosenDefaults>,
  ) => QueryState;
  withOpen: (
    value: QueryState,
    path: readonly string[],
    isOpen: boolean,
  ) => QueryState;
  withRequiredFilters: (state: QueryState, catalog: QueryCatalog) => QueryState;
}
