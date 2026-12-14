import type {
  ChartAxis,
  ChartBar,
  DurationUnit,
} from "../../../../../components/layouts/layout-database-charts/layout-database-charts.types";
import type { MetricFieldsFragment } from "../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What charts axis gives.
 */
export interface UseChartsAxisResult {
  /**
   * A value axis: a share's whole; for a duration, whole ticks.
   */
  buildChartAxis: (
    metric: Readonly<MetricFieldsFragment>,
    maximum: number,
  ) => ChartAxis;
  /**
   * The tallest a chart's columns stand: its biggest stack, or previous.
   */
  findChartMaximum: (bars: readonly ChartBar[]) => number;
  /**
   * A tick of the value axis kept short: counts compact, durations.
   */
  formatChartTick: (
    metric: Readonly<MetricFieldsFragment>,
    value: number,
    unit?: DurationUnit,
  ) => string;
}
