import type { UseSpanGroupsResult } from "../../../../hooks/use-span-groups/use-span-groups.types";
import type { AllDayColumn, AllWeekRow } from "../../calendar-all-day.types";

// 🏷️ Types

/**
 * The all-day row's days, their zone, and what draws their groups.
 */
export interface UseAllDayColumnsProperties {
  days: readonly Date[];
  timeZone: string;
  toSpanGroups: UseSpanGroupsResult["toSpanGroups"];
}

/**
 * What all day columns gives.
 */
export interface UseAllDayColumnsResult {
  columns: AllDayColumn[];
  /**
   * What runs through every day, which no column repeats; null for one day, or when nothing does.
   */
  week: AllWeekRow | null;
}
