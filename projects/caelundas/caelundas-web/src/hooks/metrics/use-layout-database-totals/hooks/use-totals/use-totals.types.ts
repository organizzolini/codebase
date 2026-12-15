import type { TotalsCardEntry } from "../../../../../components/layouts/layout-database-totals/layout-database-totals.types";
import type {
  MetricGroup,
  MetricNode,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type {
  MetricFieldsFragment,
  MetricValueFieldsFragment,
} from "../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * What totals gives.
 */
export interface UseTotalsResult {
  /**
   * A group's own color by its key, else its nearest colored.
   */
  findGroupColor: (
    node: MetricNode,
    colors: ReadonlyMap<string, string> | undefined,
  ) => string | undefined;
  /**
   * A group's value for a metric; none when the group lacks.
   */
  findGroupValue: (group: MetricGroup, metric: string) => null | number;
  /**
   * A group's share of the whole, in percent from 0.
   */
  getSharePercent: (
    value: null | number,
    total: null | number,
  ) => null | number;
  /**
   * Pairs each total with its metric, in order; a total.
   */
  toTotalsCards: (
    totals: readonly MetricValueFieldsFragment[],
    bySlug: ReadonlyMap<string, MetricFieldsFragment>,
  ) => TotalsCardEntry[];
}
