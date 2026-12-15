import type { FacetFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type { CellGroupOrdering } from "../../../../../../../query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { GroupOrder } from "../../../../../../../query-bar/components/query-data/components/data-loader/calendar-records.types";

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
