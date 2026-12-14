import type { UseLayoutMetricsOptions } from "../../../hooks/layout-database/use-layout-metrics/use-layout-metrics.types";
import type { PageData } from "../../querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { QuerySortLevel } from "../../querying/query-bar/components/sort-strip/sort-strip.types";

// 🏷️ Types

/**
 * The Charts' and Totals' properties: the table's query and the toolbar's hooks.
 */
export interface MetricLayoutProperties extends UseLayoutMetricsOptions {
  className?: string;
  /**
   * Colors by group key; none when colors are off.
   */
  groupColors?: ReadonlyMap<string, string> | undefined;
  /**
   * Called with where the top level of groups stands, once it is read, for the notice of why nothing is listed.
   */
  onPageChange?: ((page: PageData) => void) | undefined;
  /**
   * Sets the sorts the Charts' sort buttons change; the buttons are absent without it.
   */
  onSortChange?: ((sort: QuerySortLevel[] | undefined) => void) | undefined;
}
