import type {
  StickyPlan,
  StickyRow,
} from "../../../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { UseStickyShapesResult } from "../use-sticky-shapes/use-sticky-shapes.types";

// 🏷️ Types

/**
 * What sticky plan takes.
 */
export interface UseStickyPlanInput {
  /**
   * How a row that is not stuck shows.
   */
  getRowPlan: UseStickyShapesResult["getRowPlan"];
  /**
   * How a stuck group shows.
   */
  getStuckPlan: UseStickyShapesResult["getStuckPlan"];
}

/**
 * What sticky plan gives.
 */
export interface UseStickyPlanResult {
  /**
   * Where each group's section ends: the top of the next.
   */
  getBoundaries: (rows: readonly StickyRow[]) => number[];
  /**
   * How far the next section has pushed a stuck group up.
   */
  getPush: (
    row: StickyRow,
    boundary: number,
    containerTop: number,
  ) => number | undefined;
  /**
   * Where a stuck group's visible part ends; the top when gone.
   */
  getVisibleBottom: (
    row: StickyRow,
    pushed: number | undefined,
    containerTop: number,
  ) => number;
  /**
   * How each row shows under the sticky stack, whole or cut.
   */
  planStickyRows: (
    rows: readonly StickyRow[],
    containerTop: number,
  ) => StickyPlan[];
}
