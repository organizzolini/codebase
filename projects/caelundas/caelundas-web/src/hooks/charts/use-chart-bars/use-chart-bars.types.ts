import type {
  ChartBar,
  ChartBarOptions,
} from "../../../components/calendar-display/calendar-charts/calendar-charts.types";
import type {
  MetricDescriptor,
  MetricNode,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";

// 🏷️ Types

/**
 * Draws a metric's bars, stacked by subgroups where it adds up.
 */
export interface UseChartBarsResult {
  /**
   * The bars of one metric's chart, a bar for each group shown, stacked by subgroups where the metric adds up.
   */
  buildChartBars: (
    rows: readonly MetricNode[],
    metric: Readonly<MetricDescriptor>,
    options: Readonly<ChartBarOptions>,
  ) => ChartBar[];
  // TODO: Declare what the hook returns.
}
