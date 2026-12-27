import type {
  AnyQueryCatalog,
  QueryFilterRule,
  QueryState,
} from "../../../query-bar/query-bar.types";
import type {
  QueryChosenDefaults,
  QueryUnknownSlug,
} from "../../query-link.types";

// 🏷️ Types

/** DOCT:use-query-slices */
export interface UseQuerySlicesResult {
  canScore: (attributes: AnyQueryCatalog["attributes"]) => boolean;
  findRequired: (
    rules: readonly QueryFilterRule[],
    catalog: AnyQueryCatalog,
  ) => { only: Set<QueryFilterRule>; required: Set<QueryFilterRule> };
  findUnknownSlug: (
    catalog: AnyQueryCatalog,
    value: QueryState,
  ) => QueryUnknownSlug | undefined;
  isRequiredRule: (rule: QueryFilterRule, options1: AnyQueryCatalog) => boolean;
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
  withRequiredFilters: (
    state: QueryState,
    catalog: AnyQueryCatalog,
  ) => QueryState;
}
