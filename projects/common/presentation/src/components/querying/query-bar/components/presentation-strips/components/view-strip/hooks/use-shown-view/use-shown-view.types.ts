import type {
  QueryCatalogNodeOption,
  QueryCatalogOption,
  QueryFilterRule,
  QueryState,
} from "../../../../../../query-bar.types";

// 🏷️ Types

/** The catalog's views. */
export interface UseShownViewResult {
  toLinkedViews: (
    value: QueryState,
    views: readonly QueryCatalogOption[],
    options2: Readonly<{
      required: ReadonlySet<QueryFilterRule>;
      toHref: ((next: QueryState) => string | undefined) | undefined;
    }>,
  ) => QueryCatalogNodeOption[];
  toShownView: (
    views: readonly QueryCatalogOption[],
    value: QueryState,
    required: ReadonlySet<QueryFilterRule>,
  ) => string | undefined;
  toViewed: (
    value: QueryState,
    view: QueryCatalogOption | undefined,
    required: ReadonlySet<QueryFilterRule>,
  ) => QueryState;
}
