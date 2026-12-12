import type { CellGroupOrdering } from "../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What group settings gives.
 */
export interface UseGroupSettingsResult {
  /**
   * Each tag root's place in the order the API lists them, those.
   */
  getRootOrder: (facets: readonly FacetFieldsFragment[]) => Map<string, number>;
  /**
   * Whether the grouping is the default: every tag root at its first.
   */
  isDefaultGrouping: (grouping: readonly EventGroupLevelInput[]) => boolean;
  /**
   * Whether a level groups by the tags it picks, which it does.
   */
  isPickingTags: (
    grouping: readonly EventGroupLevelInput[],
    level: number,
    isDefault: boolean,
  ) => boolean;
  /**
   * What a sort asks of a cell's groups: whether the API ordered.
   */
  toGroupSort: (
    sorts: readonly QuerySortLevel[] | undefined,
    roots: ReadonlyMap<string, number> | undefined,
  ) => CellGroupOrdering;
}
