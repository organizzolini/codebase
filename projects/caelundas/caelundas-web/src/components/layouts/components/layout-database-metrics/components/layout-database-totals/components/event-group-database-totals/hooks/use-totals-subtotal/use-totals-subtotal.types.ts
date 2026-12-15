import type { MetricFieldsFragment } from "../../../../../../../../../../graphql/generated/operations";
import type { MetricGroup } from "../../../../../../../../../query-bar/components/query-data/components/data-api/events-api.types";
import type { RowFigures } from "../../event-group-database-totals.types";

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
