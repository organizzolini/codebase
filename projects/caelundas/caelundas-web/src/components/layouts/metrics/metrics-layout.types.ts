import type { EventSortLevelInput } from "../../../graphql/generated/operations";
import type { UseMetricLayoutOptions } from "../../../hooks/layout/use-metric-layout/use-metric-layout.types";

// 🏷️ Types

/**
 * The Charts' and Totals' properties: the table's query and the toolbar's hooks.
 */
export interface MetricLayoutProperties extends UseMetricLayoutOptions {
  className?: string;
  /**
   * Colors by group key; none when colors are off.
   */
  groupColors?: ReadonlyMap<string, string> | undefined;
  /**
   * Sets the sorts the Charts' sort buttons change; the buttons are absent without it.
   */
  onSortChange?:
    | ((sort: EventSortLevelInput[] | undefined) => void)
    | undefined;
}
