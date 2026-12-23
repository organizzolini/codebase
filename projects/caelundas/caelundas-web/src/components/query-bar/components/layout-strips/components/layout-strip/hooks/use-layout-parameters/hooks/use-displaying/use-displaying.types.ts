import type { AllDayMode } from "../../../../../../../../../layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.types";

// 🏷️ Types

/**
 * The handler that writes the all-day row.
 */
export interface UseDisplayingResult {
  /** Sets how the all-day row shows. */
  handleAllDayModeChange: (mode: AllDayMode) => void;
}
