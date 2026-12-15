import type {
  StickyPlan,
  StickyRow,
} from "../../../../../../../components/layouts/layout-database-table/layout-database-table.types";

// 🏷️ Types

/**
 * What sticky shapes gives.
 */
export interface UseStickyShapesResult {
  /**
   * How a row that is not stuck shows: whole, partly cut.
   */
  getRowPlan: (row: StickyRow, stackBottom: number) => StickyPlan;
  /**
   * How a stuck group shows: whole, pushed up and cut.
   */
  getStuckPlan: (pushed: number, lowest: boolean) => StickyPlan;
}
