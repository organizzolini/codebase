import type {
  QueryFacetModel,
  QueryMenuModel,
} from "../../../../../components/controls/query-strip/query-strip.types";
import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { MetricFieldsFragment } from "../../../../../graphql/generated/operations";
import type { UseQueryStripFacetResult } from "../../../use-query-strip-facet/use-query-strip-facet.types";
import type { UseSortLevelsResult } from "../use-sort-levels/use-sort-levels.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the sorts' facets are built from.
 */
export interface UseSortFacetsProperties {
  bySlug: ReadonlyMap<string, MetricFieldsFragment>;
  fields: readonly EventGroupField[];
  /**
   * Folds the strip; the Fold option is disabled when absent.
   */
  fold?: (() => void) | undefined;
  isDefault: boolean;
  items: readonly CascaderNode[];
  /**
   * How sorts are read and written, given by the strip so the stack stays shallow.
   */
  levels: UseSortLevelsResult;
  /**
   * The menu builders, given by the strip so the stack stays shallow.
   */
  menus: UseQueryStripFacetResult;
  onChange: (sorts: QuerySortLevel[]) => void;
  sorts: readonly QuerySortLevel[];
}

/**
 * The facet of each sort, their names and the opener's tree.
 */
export interface UseSortFacetsResult {
  facets: QueryFacetModel[];
  menu: QueryMenuModel;
  /**
   * The facet names, which a folded strip counts.
   */
  names: string[];
}
