import type { UseSpanGroupsResult } from "../../../../../../hooks/use-span-groups/use-span-groups.types";
import type { AllDayColumn } from "../../../../calendar-all-day.types";

// 🏷️ Types

/**
 * What draws a column's groups.
 */
export interface UseDayColumnProperties {
  toSpanGroups: UseSpanGroupsResult["toSpanGroups"];
}

/**
 * What day column gives.
 */
export interface UseDayColumnResult {
  /**
   * A day's column among the days shown, less what runs through them all.
   */
  toColumn: (
    day: string,
    shown: Readonly<{ first: string; last: string }>,
  ) => AllDayColumn;
}
