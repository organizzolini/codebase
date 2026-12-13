import type { CellGroupOrdering } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { GroupOrder } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * The facets that name its roots, and the API's order of groups.
 */
export interface UseGroupSortProperties {
  facets: readonly FacetFieldsFragment[];
  groupOrder: null | readonly GroupOrder[] | undefined;
}

/**
 * What builds a cell's groups, and how they are ordered.
 */
export interface UseGroupSortResult {
  groupSort: CellGroupOrdering;
}
