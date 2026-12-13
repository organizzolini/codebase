import type {
  StickyPlan,
  StickyRow,
} from "../../../../../components/layouts/layout-database-table/layout-database-table.types";

// 🏷️ Types

/**
 * What table sticky gives.
 */
export interface UseTableStickyResult {
  /**
   * Applies the plan to a scroller's rows: each clipped, pushed.
   */
  clipUnderStickyStack: (container: HTMLElement | null) => void;
  /**
   * How each row shows under the sticky stack: pushed out, cut.
   */
  planStickyRows: (
    rows: readonly StickyRow[],
    containerTop: number,
  ) => StickyPlan[];
}
