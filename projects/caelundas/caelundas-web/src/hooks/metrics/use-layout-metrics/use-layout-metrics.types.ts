import type { DateRangeValue } from "../../../components/page/calendar-date-picker/calendar-date-picker.types";
import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { MetricsData } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { LoadedMetrics } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-metrics.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { ToolbarNavigation } from "../../layouts/use-toolbar-navigation/use-toolbar-navigation.types";

// 🏷️ Types

/**
 * Days, filter, grouping, comparison, sorts, loaded metrics, and toolbar actions.
 */
export interface UseLayoutMetricsOptions {
  anchor: Date;
  compare: boolean;
  filter: EventFilterQuery | undefined;
  grouping: readonly EventGroupLevelInput[];
  /**
   * The last day measured, as `YYYY-MM-DD`; the anchor's whole month when absent.
   */
  lastDay?: string | undefined;
  /**
   * What the load read; none until it lands.
   */
  loadedMetrics: LoadedMetrics | null;
  onNavigationChange: (navigation: ToolbarNavigation) => void;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  sort: readonly QuerySortLevel[] | undefined;
  timeZone: string;
}

/**
 * The loaded metrics, what they were read by, and status.
 */
export interface UseLayoutMetricsResult {
  /**
   * Totals of the metrics shown only; absent until the load lands.
   */
  data: MetricsData | undefined;
  /**
   * The first and last day read.
   */
  days: readonly [string, string];
  /**
   * The metrics shown, first first.
   */
  metrics: readonly string[];
  /**
   * The metrics to read for the groups: those shown, and those a sort orders by.
   */
  readMetrics: readonly string[];
  status: "loading" | "ready";
}
