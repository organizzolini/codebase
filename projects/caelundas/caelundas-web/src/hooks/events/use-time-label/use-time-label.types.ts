import type { DayOpener } from "../../../components/time-labels/time-label/time-label.types";
import type { TimeLabelLevel } from "./hooks/use-time-label-levels/use-time-label-levels.types";

// 🏷️ Types

/**
 * What time label needs: the period, its level, and what opens a layout.
 */
export interface UseTimeLabelProperties {
  /**
   * The day as `YYYY-MM-DD`, which the label's levels open.
   */
  day: string;
  level: TimeLabelLevel;
  opener: DayOpener | undefined;
}

/**
 * What time label gives.
 */
export interface UseTimeLabelResult {
  /**
   * What a click does; undefined when the label opens nothing by a click.
   */
  handleOpen: (() => void) | undefined;
  /**
   * Opens a level of the day from the menu.
   */
  handleOpenLevel: ((target: TimeLabelLevel) => void) | undefined;
}
