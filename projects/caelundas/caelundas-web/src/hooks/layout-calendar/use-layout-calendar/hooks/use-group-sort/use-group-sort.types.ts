import type { CellGroupOrdering } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * The facets that name its roots, and the sorts that order groups.
 */
export interface UseGroupSortProperties {
  facets: readonly FacetFieldsFragment[];
  sort: readonly QuerySortLevel[] | undefined;
}

/**
 * What builds a cell's groups, and how they are ordered.
 */
export interface UseGroupSortResult {
  groupSort: CellGroupOrdering;
}
