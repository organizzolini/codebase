import type { CellGroupOrdering } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { GroupOrder } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * The facets that name its roots, and the API's order of groups.
 */
export interface UseCellGroupOrderingProperties {
  facets: readonly FacetFieldsFragment[];
  groupOrder: null | readonly GroupOrder[] | undefined;
}

/**
 * What cell group ordering gives.
 */
export interface UseCellGroupOrderingResult {
  cellGroupOrdering: CellGroupOrdering;
}
