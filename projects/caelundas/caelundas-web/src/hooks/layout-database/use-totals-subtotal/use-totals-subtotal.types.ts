import type { RowFigures } from "../../../components/event-groups/event-group-database-totals/event-group-database-totals.types";
import type { MetricGroup } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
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
