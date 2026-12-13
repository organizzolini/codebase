import type { MetricChange } from "../../../components/layouts/layout-database-metrics/layout-database-metrics.types";
import type {
  MetricFieldsFragment,
  MetricValueFieldsFragment,
} from "../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What metric values gives.
 */
export interface UseMetricValuesResult {
  /**
   * One metric's value among a group's or the total's, or nothing.
   */
  findMetricValue: (
    values: readonly MetricValueFieldsFragment[],
    slug: string,
  ) => MetricValueFieldsFragment | undefined;
  /**
   * How a metric moved from the previous period: the change.
   */
  formatMetricChange: (
    metric: Readonly<MetricFieldsFragment>,
    value: null | number,
    previous: null | number,
  ) => MetricChange;
  /**
   * A metric's number as text, by its unit: separated counts.
   */
  formatMetricValue: (
    metric: Readonly<MetricFieldsFragment>,
    value: null | number,
    timeZone?: string,
  ) => string;
}
