import type {
  MetricFieldsFragment,
  MetricValueFieldsFragment,
} from "../../../../../../graphql/generated/operations";
import type { MetricChange } from "../../layout-database-metrics.types";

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
   * How a metric moved from the previous period.
   */
  formatMetricChange: (
    metric: Readonly<MetricFieldsFragment>,
    value: null | number,
    previous: null | number,
  ) => MetricChange;
  /**
   * A metric's number as text, by its unit.
   */
  formatMetricValue: (
    metric: Readonly<MetricFieldsFragment>,
    value: null | number,
    timeZone?: string,
  ) => string;
}
