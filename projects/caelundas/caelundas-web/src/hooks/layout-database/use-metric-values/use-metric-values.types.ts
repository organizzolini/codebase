import type {
  MetricCatalog,
  MetricChange,
} from "../../../components/layouts/layout-database-metrics/layout-database-metrics.types";
import type {
  MetricFieldsFragment,
  MetricValueFieldsFragment,
} from "../../../graphql/generated/operations";
import type { LayoutName } from "../../layouts/use-layout-parameters/layout-names.types";
import type { CascaderNode } from "@codebase/presentation";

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
  /**
   * The picker's nested choices: the catalog's metrics under Counts, Durations, Share.
   */
  getMetricOptions: (
    catalog: Readonly<MetricCatalog>,
    layout?: LayoutName,
  ) => CascaderNode[];
  /**
   * Whether a metric is a date, not a duration.
   */
  isInstantMetric: (
    metric: Readonly<MetricFieldsFragment> | undefined,
  ) => boolean;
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
    layout: LayoutName | undefined,
    slugs?: readonly string[],
  ) => readonly string[];
}
