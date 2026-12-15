import type { EventGroupLevelInput } from "../../../../../../graphql/generated/operations";
import type { DateRangeValue } from "../../../../../query-bar/components/filter-strip/components/calendar-date-picker/calendar-date-picker.types";
import type { EventFilterQuery } from "../../../../../query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { MetricsData } from "../../../../../query-bar/components/query-data/components/data-api/events-api.types";
import type { QuerySortLevel } from "../../../../../query-bar/components/sort-strip/sort-strip.types";
import type { CalendarNavigation } from "../../../../hooks/use-calendar-navigation/use-calendar-navigation.types";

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
  onNavigationChange: (navigation: CalendarNavigation) => void;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  sort: readonly QuerySortLevel[] | undefined;
  timeZone: string;
}

/**
 * The days' metrics, their change from the prior period, and read status.
 */
export interface UseLayoutMetricsResult {
  /**
   * The metrics read, the last answer kept while the next loads; totals of the metrics shown only.
   */
  data: MetricsData | undefined;
  error: Error | undefined;
  refetch: () => void;
  status: "error" | "loading" | "ready";
}
