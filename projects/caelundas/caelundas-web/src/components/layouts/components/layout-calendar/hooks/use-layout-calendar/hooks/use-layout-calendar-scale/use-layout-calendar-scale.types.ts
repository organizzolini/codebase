import type { GridLayoutName } from "../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { UseLayoutCalendarMonthResult } from "./hooks/use-layout-calendar-month/use-layout-calendar-month.types";

// 🏷️ Types

/**
 * Which scale the calendar shows, and whether the page is a phone's.
 */
export interface UseLayoutCalendarScaleProperties {
  compact: boolean;
  layout: GridLayoutName;
}

/**
 * How the scale lays out and merges its busy days.
 */
export type UseLayoutCalendarScaleResult = UseLayoutCalendarMonthResult;
