import type {
  MetricDescriptor,
  MetricGroup,
  MetricNode,
  MetricValue,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { TotalsCardEntry } from "../../../components/calendar-display/calendar-totals/calendar-totals.types";

// 🏷️ Types

/**
 * The readings the Totals layout takes from the metric tree.
 */
export interface UseTotalsResult {
  /**
   * A group's own color by its key, else its nearest colored ancestor's; none when colors are off.
   */
  findGroupColor: (
    node: MetricNode,
    colors: ReadonlyMap<string, string> | undefined,
  ) => string | undefined;
  /**
   * A group's value for a metric; none when the group lacks it.
   */
  findGroupValue: (group: MetricGroup, metric: string) => null | number;
  /**
   * A share of the whole in percent from 0 to 100; none when either is unknown or the whole is nothing.
   */
  getSharePercent: (
    value: null | number,
    total: null | number,
  ) => null | number;
  /**
   * Pairs each total with its metric, in order; a total the catalog lacks is left out.
   */
  toTotalsCards: (
    totals: readonly MetricValue[],
    bySlug: ReadonlyMap<string, MetricDescriptor>,
  ) => TotalsCardEntry[];
  // TODO: Declare what the hook returns.
}
