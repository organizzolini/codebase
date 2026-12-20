import type { QueryParameters } from "../../../../../layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";

// 🏷️ Types

/**
 * The link's view keys.
 */
export interface UseViewQueryResult {
  /** What the link holds now. */
  value: ViewQuery;
}

/**
 * The link's filter, group and sort.
 */
export type ViewQuery = Pick<QueryParameters, "filter" | "group" | "sort">;
