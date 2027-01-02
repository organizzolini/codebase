import type { QueryCatalog } from "../../../query-bar/query-bar.types";
import type {
  QueryFilterRule,
  QueryState,
} from "../../components/query-language/query-language.types";
import type {
  QueryChosenDefaults,
  QueryUnknownSlug,
} from "../../query-link.types";
import type { UseQueryCatalogResult } from "../use-query-catalog/use-query-catalog.types";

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
  toChosen: (
    next: QueryState,
    previous: QueryState,
    defaults: Readonly<QueryChosenDefaults> | undefined,
  ) => QueryState;
  withOpen: (
    value: QueryState,
    path: readonly string[],
    isOpen: boolean,
  ) => QueryState;
  withRequiredFilters: (
    state: QueryState,
    catalog: QueryCatalog,
    findOption: UseQueryCatalogResult["findOption"],
  ) => QueryState;
}
