import type { CellGroupOrdering } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * The tag roots and the sorts that order a cell's groups.
 */
export interface UseGroupSortProperties {
  facets: readonly FacetFieldsFragment[];
  sort: readonly QuerySortLevel[] | undefined;
}

/**
 * The roots' order, and how the groups of a cell are ordered.
 */
export interface UseGroupSortResult {
  groupSort: CellGroupOrdering;
  /**
   * Each default root's place, which ranks the groups a sort by tag orders.
   */
  roots: ReadonlyMap<string, number>;
}
