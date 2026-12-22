import type { LayoutCalendarGeometry } from "../../../../../../layout-calendar.types";

// 🏷️ Types

/**
 * How the week lays out and merges its busy days.
 */
export interface UseLayoutCalendarWeekResult {
  /**
   * The most events side by side before they merge.
   */
  crowdingLimit: number | undefined;
  /**
   * How the scale's calendar is framed and scrolls.
   */
  geometry: LayoutCalendarGeometry;
}
