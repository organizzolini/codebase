import type { DateRangeValue } from "../../../components/page/calendar-date-picker/calendar-date-picker.types";
import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { MetricsData } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { CalendarNavigation } from "../../layouts/use-calendar-navigation/use-calendar-navigation.types";

// 🏷️ Types

/**
 * What the metrics are of (days, filter, grouping, metrics, comparison), the sorts, and what the toolbar and range move.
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
 * The metrics read for the days shown, with their change against the period before, and how the read stands.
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
