import type { AllDayColumn } from "../../calendar-all-day.types";

// 🏷️ Types

/**
 * The all-day row's days, their zone, and the groups' colors.
 */
export interface UseAllDayColumnsProperties {
  days: readonly Date[];
  groupColors: ReadonlyMap<string, string> | undefined;
  timeZone: string;
}

/**
 * What all day columns gives.
 */
export interface UseAllDayColumnsResult {
  columns: AllDayColumn[];
}
