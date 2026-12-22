import type { LayoutCalendarGeometry } from "../../../../../../layout-calendar.types";

// 🏷️ Types

/**
 * How the month lays out; it merges nothing.
 */
export interface UseLayoutCalendarMonthResult {
  /**
   * The most events side by side before they merge.
   */
  crowdingLimit: number | undefined;
  /**
   * How the scale's calendar is framed and scrolls.
   */
  geometry: LayoutCalendarGeometry;
}
