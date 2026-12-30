import type { LayoutName } from "../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";

// 🏷️ Types

/**
 * The days the sky behind a layout stands for, each as `YYYY-MM-DD`.
 */
export interface SkyfieldPeriod {
  /**
   * The first and last day the layout's events are on.
   */
  days: readonly [string, string];
  /**
   * The day whose sky is drawn.
   */
  skyDate: string;
}

/**
 * What useSkyfieldPeriod returns.
 */
export interface UseSkyfieldPeriodResult {
  /**
   * Reads the period of a layout, the month's where the link names none.
   */
  readSkyfieldPeriod: (
    dates: readonly [string, string] | undefined,
    layout: LayoutName | undefined,
  ) => SkyfieldPeriod;
}
