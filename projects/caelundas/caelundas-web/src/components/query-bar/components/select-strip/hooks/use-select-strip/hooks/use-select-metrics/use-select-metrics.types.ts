import type { LayoutName } from "../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type {
  QueryFacetModel,
  QueryMenuModel,
} from "../../../../../query-strip/query-strip.types";

// 🏷️ Types

/**
 * The layout whose metrics the link lists and how the strip folds.
 */
export interface UseSelectMetricsProperties {
  /**
   * Folds the strip; the Fold option is disabled when absent.
   */
  fold?: (() => void) | undefined;
  /**
   * The layout the metrics are for; the Charts do not offer dates.
   */
  layout: LayoutName;
  /**
   * Writes the metrics to the link, given by the strip so the stack stays shallow.
   */
  onChange: (metrics: string[]) => void;
  /**
   * The link's metrics.
   */
  value: readonly string[];
}

/**
 * The facet of each metric measured, their names and the opener's tree.
 */
export interface UseSelectMetricsResult {
  facets: QueryFacetModel[];
  menu: QueryMenuModel;
  /**
   * The facet names, which a folded strip counts.
   */
  names: string[];
}
