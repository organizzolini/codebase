import type { EventGroupLevelInput } from "../../../../../../../calendar-frame/events-api.types";
import type { UseQueryStripFacetResult } from "../../../../../../hooks/use-query-strip-facet/use-query-strip-facet.types";
import type { LayoutName } from "../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type {
  QueryFacetModel,
  QueryMenuModel,
} from "../../../../../query-strip/query-strip.types";
import type { EventGroupField } from "../../../use-group-query/event-groups.types";
import type { UseGroupStripLevelsResult } from "../use-group-strip-levels/use-group-strip-levels.types";
import type { UseGroupStripReplaceResult } from "../use-group-strip-replace/use-group-strip-replace.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the grouping's facets are built from.
 */
export interface UseGroupFacetsProperties {
  fields: readonly EventGroupField[];
  /**
   * Folds the strip; the Fold option is disabled when absent.
   */
  fold?: (() => void) | undefined;
  grouping: readonly EventGroupLevelInput[];
  isDefault: boolean;
  items: readonly CascaderNode[];
  layout: LayoutName;
  /**
   * What the levels say of themselves, given by the strip so the stack stays shallow.
   */
  levelsApi: UseGroupStripLevelsResult;
  /**
   * The menu builders, given by the strip so the stack stays shallow.
   */
  menus: UseQueryStripFacetResult;
  onChange: (grouping: EventGroupLevelInput[]) => void;
  /**
   * How a menu's ticks change the grouping, given by the strip so the stack stays shallow.
   */
  replace: UseGroupStripReplaceResult;
}

/**
 * The facets, the opener's tree, hint and names.
 */
export interface UseGroupFacetsResult {
  facets: QueryFacetModel[];
  hint: string | undefined;
  menu: QueryMenuModel;
  /**
   * The facet names, which a folded strip counts.
   */
  names: string[];
}
