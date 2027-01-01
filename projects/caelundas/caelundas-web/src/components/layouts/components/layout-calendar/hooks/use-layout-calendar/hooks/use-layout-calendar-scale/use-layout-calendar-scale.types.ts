import type { GridLayoutName } from "../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { UseLayoutCalendarMonthResult } from "./hooks/use-layout-calendar-month/use-layout-calendar-month.types";

// 🏷️ Types

/**
 * Which scale the calendar shows, and how the page holds it.
 */
export interface UseLayoutCalendarScaleProperties {
  compact: boolean;
  filtersBelow?: boolean | undefined;
  layout: GridLayoutName;
}

/**
 * How the scale lays out and merges its busy days.
 */
export type UseLayoutCalendarScaleResult = UseLayoutCalendarMonthResult;
