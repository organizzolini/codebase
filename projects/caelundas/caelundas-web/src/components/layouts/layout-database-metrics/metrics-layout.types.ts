import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { ToolbarNavigation } from "../../../hooks/layouts/use-toolbar-navigation/use-toolbar-navigation.types";
import type { DateRangeValue } from "../../page/calendar-date-picker/calendar-date-picker.types";
import type { GroupTree } from "../../querying/query-bar/components/query-data/components/data-group-tree/calendar-group-tree.types";
import type { LoadedMetrics } from "../../querying/query-bar/components/query-data/components/data-reads/calendar-metrics.types";
import type { QuerySortLevel } from "../../querying/query-bar/components/sort-strip/sort-strip.types";

// 🏷️ Types

/**
 * Days, grouping, comparison, sorts, loaded metrics, and toolbar actions.
 */
export interface MetricLayoutOptions {
  anchor: Date;
  compare: boolean;
  grouping: readonly EventGroupLevelInput[];
  /**
   * The last day measured, as `YYYY-MM-DD`; the anchor's whole month when absent.
   */
  lastDay?: string | undefined;
  /**
   * What the load read.
   */
  loadedMetrics: LoadedMetrics;
  onNavigationChange: (navigation: ToolbarNavigation) => void;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  sort: readonly QuerySortLevel[] | undefined;
  timeZone: string;
}

/**
 * The Charts' and Totals' properties: the table's query and the toolbar's hooks.
 */
export interface MetricLayoutProperties extends MetricLayoutOptions {
  className?: string;
  /**
   * Colors by group key; none when colors are off.
   */
  groupColors?: ReadonlyMap<string, string> | undefined;
  /**
   * Sets the sorts the Charts' sort buttons change; the buttons are absent without it.
   */
  onSortChange?: ((sort: QuerySortLevel[] | undefined) => void) | undefined;
  /**
   * The groups the load read for the grouped layout; none before it lands, and without a grouping.
   */
  tree: GroupTree | null;
}
