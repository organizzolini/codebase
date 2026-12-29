import type { TIME_LABEL_LEVELS } from "./use-time-label-levels.constants";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * A scale a time label can be on.
 */
export type TimeLabelLevel = (typeof TIME_LABEL_LEVELS)[number];

/**
 * A time label menu's item: a level, its icon, and whether current.
 */
export interface TimeLabelLevelItem {
  icon: ReactNode;
  isCurrent: boolean;
  label: string;
  level: TimeLabelLevel;
}

/**
 * What time label levels gives.
 */
export interface UseTimeLabelLevelsResult {
  /**
   * The menu items of a label on a level.
   */
  listTimeLabelLevelItems: (current: TimeLabelLevel) => TimeLabelLevelItem[];
}
