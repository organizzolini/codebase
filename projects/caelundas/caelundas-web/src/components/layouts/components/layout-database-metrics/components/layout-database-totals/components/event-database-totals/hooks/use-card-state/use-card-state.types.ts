import type { MetricGroup } from "../../../../../../../../../calendar-frame/events-api.types";
import type { TotalsCardState } from "../../components/totals-group-list/totals-group-list.types";

// 🏷️ Types

/**
 * What cardState gives.
 */
export interface UseCardStateResult {
  /**
   * Whether a group can open and is open, with its subgroups.
   */
  toCardState: (
    group: Readonly<MetricGroup>,
    expanded: ReadonlySet<string>,
  ) => TotalsCardState;
}
