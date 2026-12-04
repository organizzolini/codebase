import type {
  StickyPlan,
  StickyRow,
} from "../../../components/calendar-display/calendar-table/calendar-table.types";

// 🏷️ Types

/**
 * Plans which of the table's rows stay stuck under the header, and how far each is pushed up.
 */
export interface UseStickyPlanResult {
  /**
   * How each row shows under the sticky stack: pushed out, cut away, or whole, covered dividers hidden.
   */
  planStickyRows: (
    rows: readonly StickyRow[],
    containerTop: number,
  ) => StickyPlan[];
  // TODO: Declare what the hook returns.
}
