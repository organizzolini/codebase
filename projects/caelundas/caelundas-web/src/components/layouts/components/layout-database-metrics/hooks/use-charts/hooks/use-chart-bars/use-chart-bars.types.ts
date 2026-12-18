import type { MetricFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type {
  MetricGroup,
  MetricNode,
} from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type {
  ChartBar,
  ChartBarOptions,
} from "../../../../components/layout-database-charts/layout-database-charts.types";
import type { UseMetricValuesResult } from "../../../use-metric-values/use-metric-values.types";
import type { UseChartSegmentsResult } from "../use-chart-segments/use-chart-segments.types";

// 🏷️ Types

/**
 * What chart bars takes.
 */
export interface UseChartBarsInput {
  /**
   * Finds a metric's value among a group's.
   */
  findMetricValue: UseMetricValuesResult["findMetricValue"];
  /**
   * Writes how a value moved from the previous period's.
   */
  formatMetricChange: UseMetricValuesResult["formatMetricChange"];
  /**
   * Builds the pieces a group's bar is drawn from.
   */
  toSegments: UseChartSegmentsResult["toSegments"];
}

/**
 * What chart bars gives.
 */
export interface UseChartBarsResult {
  /**
   * The bars of one metric's chart, a bar for each group.
   */
  buildChartBars: (
    rows: readonly MetricNode[],
    metric: Readonly<MetricFieldsFragment>,
    options: Readonly<ChartBarOptions>,
  ) => ChartBar[];
  /**
   * The whole the shares are taken of: the sum of the groups.
   */
  findWhole: (
    rows: readonly MetricNode[],
    metric: Readonly<MetricFieldsFragment>,
  ) => number;
  /**
   * A group's number for a metric, and the previous period's.
   */
  readGroupValue: (
    group: MetricGroup,
    slug: string,
  ) => { previous: null | number; value: null | number };
}
