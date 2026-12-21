import type { MetricFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { MetricCatalog } from "../../layout-database-metrics.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What metric options gives.
 */
export interface UseMetricOptionsResult {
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
