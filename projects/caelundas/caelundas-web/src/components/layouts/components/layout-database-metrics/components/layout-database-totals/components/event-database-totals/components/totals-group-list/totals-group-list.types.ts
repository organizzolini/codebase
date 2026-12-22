import type { MetricGroup } from "../../../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * A card's loaded subgroups, whether it opens, and whether it is open.
 */
export interface TotalsCardState {
  children: readonly MetricGroup[];
  isExpandable: boolean;
  open: boolean;
}
