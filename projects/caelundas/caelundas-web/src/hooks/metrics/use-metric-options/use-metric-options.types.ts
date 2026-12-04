import type {
  MetricCatalog,
  MetricDescriptor,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { CalendarViewName } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Offers the metrics as the picker's nested choices.
 */
export interface UseMetricOptionsResult {
  /**
   * The picker's nested choices: the catalog's metrics under Counts, Durations, Share of time and Times, each with its icon and note.
   */
  getMetricOptions: (
    catalog: Readonly<MetricCatalog>,
    view?: CalendarViewName,
  ) => CascaderNode[];
  /**
   * Whether a metric is a date, not a duration or a count, so a chart's axis cannot scale it.
   */
  isInstantMetric: (metric: Readonly<MetricDescriptor> | undefined) => boolean;
  // TODO: Declare what the hook returns.
}
