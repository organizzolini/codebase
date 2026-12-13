import type {
  QueryFacetModel,
  QueryMenuModel,
} from "../../../../../components/controls/query-strip/query-strip.types";
import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../layouts/use-layout-parameters/layout-names.types";
import type { UseQueryStripFacetResult } from "../../../../query-strip/use-query-strip-facet/use-query-strip-facet.types";
import type { UseGroupStripReplaceResult } from "../../../use-group-strip-replace/use-group-strip-replace.types";
import type { UseGroupStripRunsResult } from "../../../use-group-strip-runs/use-group-strip-runs.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the grouping's facets are built from.
 */
export interface UseGroupFacetsProperties {
  /**
   * The levels the one Tags facet stands for, when the link names no grouping.
   */
  defaultLevels: readonly number[];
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
   * The menu builders, given by the strip so the stack stays shallow.
   */
  menus: UseQueryStripFacetResult;
  onChange: (grouping: EventGroupLevelInput[]) => void;
  /**
   * How a menu's ticks change the grouping, given by the strip so the stack stays shallow.
   */
  replace: UseGroupStripReplaceResult;
  /**
   * Every tag root as a level, which the default grouping is.
   */
  rootGrouping: readonly EventGroupLevelInput[];
  /**
   * What the runs say of themselves, given by the strip so the stack stays shallow.
   */
  runsApi: UseGroupStripRunsResult;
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
