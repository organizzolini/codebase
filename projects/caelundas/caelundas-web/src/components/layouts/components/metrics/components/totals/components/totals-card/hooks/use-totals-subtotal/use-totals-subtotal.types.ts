import type { MetricFieldsFragment } from "../../../../../../../../../../graphql/generated/operations";
import type { MetricGroup } from "../../../../../../metrics.types";
import type { RowFigures } from "../../components/totals-subtotal/totals-subtotal.types";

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
