import type { EventGroupLevelInput } from "../../../../../../graphql/generated/operations";
import type { MetricsData } from "../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type { DateRangeValue } from "../../../../../query-bar/components/filter-strip/components/calendar-date-picker/calendar-date-picker.types";
import type { EventFilterQuery } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { QuerySortLevel } from "../../../../../query-bar/components/sort-strip/sort-strip.types";
import type { ToolbarNavigation } from "../../../../hooks/use-toolbar-navigation/use-toolbar-navigation.types";

// 🏷️ Types

/**
 * Days, filter, grouping, metrics, comparison, sorts, and toolbar and range actions.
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
  metrics: readonly string[];
  onNavigationChange: (navigation: ToolbarNavigation) => void;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  sort: readonly QuerySortLevel[] | undefined;
  timeZone: string;
}

/**
 * The days' metrics, their change from the prior period, and read status.
 */
export interface UseLayoutMetricsResult {
  /**
   * The whole set's metrics, the last answer kept while the next loads; totals of the metrics shown only, and no groups.
   */
  data: MetricsData | undefined;
  /**
   * The first and last day read.
   */
  days: readonly [string, string];
  error: Error | undefined;
  /**
   * The metrics to read for the groups: those shown, and those a sort orders by.
   */
  readMetrics: readonly string[];
  refetch: () => void;
  status: "error" | "loading" | "ready";
}
