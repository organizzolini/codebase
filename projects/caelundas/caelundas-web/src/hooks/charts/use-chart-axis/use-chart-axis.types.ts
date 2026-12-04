import type {
  ChartAxis,
  ChartBar,
  DurationUnit,
} from "../../../components/calendar-display/calendar-charts/calendar-charts.types";
import type { MetricDescriptor } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";

// 🏷️ Types

/**
 * Scales a chart: its axis, its tallest bar and its ticks as text.
 */
export interface UseChartAxisResult {
  /**
   * A value axis: a share's whole; for a duration, whole ticks in the unit its biggest value calls for; else to the biggest value.
   */
  buildChartAxis: (
    metric: Readonly<MetricDescriptor>,
    maximum: number,
  ) => ChartAxis;
  /**
   * The tallest a chart's columns stand: its biggest stack, or previous value.
   */
  findChartMaximum: (bars: readonly ChartBar[]) => number;
  /**
   * A tick of the value axis kept short: counts compact, durations in the axis's unit, shares as percents.
   */
  formatChartTick: (
    metric: Readonly<MetricDescriptor>,
    value: number,
    unit?: DurationUnit,
  ) => string;
  // TODO: Declare what the hook returns.
}
