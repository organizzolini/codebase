import type { LayoutCalendarGeometry } from "../../../../../../layout-calendar.types";

// 🏷️ Types

/**
 * How the day lays out and merges its busy days.
 */
export interface UseLayoutCalendarDayResult {
  /**
   * The most events side by side before they merge.
   */
  crowdingLimit: number | undefined;
  /**
   * How the scale's calendar is framed and scrolls.
   */
  geometry: LayoutCalendarGeometry;
}
