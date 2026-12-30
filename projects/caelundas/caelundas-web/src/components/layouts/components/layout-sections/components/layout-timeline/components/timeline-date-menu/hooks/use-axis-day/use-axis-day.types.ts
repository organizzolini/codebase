import type { PointerEvent } from "react";

// 🏷️ Types

/**
 * The day last pressed on the timeline's dates.
 */
export interface UseAxisDayResult {
  /**
   * The day as `YYYY-MM-DD`; undefined once anything but a date is pressed.
   */
  day: string | undefined;
  /**
   * Reads the day under a press, which comes before the menu it opens.
   */
  handlePointerDown: (event: PointerEvent<HTMLElement>) => void;
  /**
   * The day in words, such as "Sun 21, June 2026".
   */
  label: string | undefined;
}
