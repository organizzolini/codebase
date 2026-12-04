import type { MetricCatalog } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { CalendarViewName } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";

// 🏷️ Types

/**
 * Lists the chart metrics and resolves the picked ones.
 */
export interface UseMetricListResult {
  /**
   * The metrics the Charts draw: those given without the dates.
   */
  listChartMetrics: (
    catalog: Readonly<MetricCatalog>,
    slugs: readonly string[],
  ) => readonly string[];
  /**
   * The metrics a layout shows: the link's that the catalog knows.
   */
  resolveMetrics: (
    catalog: Readonly<MetricCatalog>,
    view: CalendarViewName | undefined,
    slugs?: readonly string[],
  ) => readonly string[];
  // TODO: Declare what the hook returns.
}
