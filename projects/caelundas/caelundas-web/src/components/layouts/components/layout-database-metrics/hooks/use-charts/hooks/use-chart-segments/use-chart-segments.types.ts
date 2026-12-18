import type { MetricFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type {
  MetricGroup,
  MetricNode,
} from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type {
  ChartBarOptions,
  ChartSegment,
} from "../../../../components/layout-database-charts/layout-database-charts.types";
import type { UseMetricValuesResult } from "../../../use-metric-values/use-metric-values.types";

// 🏷️ Types

/**
 * What chart segments takes.
 */
export interface UseChartSegmentsInput {
  /**
   * Finds a metric's value among a group's.
   */
  findMetricValue: UseMetricValuesResult["findMetricValue"];
}

/**
 * What chart segments gives.
 */
export interface UseChartSegmentsResult {
  /**
   * A ratio as a whole percent, such as `40%`.
   */
  formatShare: (ratio: number) => string;
  /**
   * What a group's bar is drawn from: its subgroups for a metric.
   */
  listParts: (
    node: MetricNode,
    metric: Readonly<MetricFieldsFragment>,
  ) => readonly MetricGroup[];
  /**
   * The pieces a group's bar is drawn from, each in its color.
   */
  toSegments: (
    node: MetricNode,
    metric: Readonly<MetricFieldsFragment>,
    context: Readonly<{ options: ChartBarOptions; whole: number }>,
  ) => ChartSegment[];
}
