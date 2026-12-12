import type { MetricGroup } from "../../../components/layouts/layout-database-metrics/layout-database-metrics.types";
import type { RowFigures } from "../../../components/layouts/layout-database-totals/components/totals-subtotal/totals-subtotal.types";
import type { MetricFieldsFragment } from "../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What totals subtotal gives.
 */
export interface UseTotalsSubtotalResult {
  /**
   * A group's number for a metric, the previous period's.
   */
  readRowFigures: (
    group: MetricGroup,
    metric: MetricFieldsFragment,
    whole: null | number,
  ) => RowFigures;
}
