import type {
  QueryCatalog,
  QueryFilterRule,
  QueryState,
} from "../../../query-bar/query-bar.types";
import type { HeadingEntry } from "../../../query-results/components/heading-level/components/heading-list/heading-list.types";
import type {
  QueryHeading,
  QueryResultsShared,
} from "../../../query-results/query-results.types";
import type {
  QueryChosenDefaults,
  QueryUnknownSlug,
} from "../../query-link.types";

// 🏷️ Types

/** The query's slices. */
export interface UseQuerySlicesResult {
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
    defaults: Readonly<QueryChosenDefaults>,
  ) => QueryState;
  toHeadingEntries: (
    headings: readonly QueryHeading[] | undefined,
    level: Pick<QueryResultsShared<never>, "onChange" | "value"> & {
      path: readonly string[];
    },
  ) => HeadingEntry[];
  withRequiredFilters: (state: QueryState, catalog: QueryCatalog) => QueryState;
}
