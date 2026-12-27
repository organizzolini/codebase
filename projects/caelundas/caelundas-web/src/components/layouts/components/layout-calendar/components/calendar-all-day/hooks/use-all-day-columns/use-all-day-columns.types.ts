import type { UseBandGroupsResult } from "../../../calendar-month-grid/components/calendar-period-band/hooks/use-band-groups/use-band-groups.types";
import type { AllDayColumn, AllWeekRow } from "../../calendar-all-day.types";

// 🏷️ Types

/**
 * The all-day row's days, their zone, and what draws their groups.
 */
export interface UseAllDayColumnsProperties {
  days: readonly Date[];
  timeZone: string;
  toBandGroups: UseBandGroupsResult["toBandGroups"];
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
