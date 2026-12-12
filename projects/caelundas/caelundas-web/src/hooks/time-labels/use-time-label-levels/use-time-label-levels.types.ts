import type { DayLevel } from "../../../components/layouts/layout-calendar-month/layout-calendar-month.types";
import type { TIME_LABEL_LEVELS } from "./use-time-label-levels.constants";
import type { LucideIcon } from "lucide-react";

// 🏷️ Types

/**
 * A scale a time label can be on.
 */
export type TimeLabelLevel = (typeof TIME_LABEL_LEVELS)[number];

/**
 * A time label menu's item: a level, its icon, and whether current.
 */
export interface TimeLabelLevelItem {
  Icon: LucideIcon;
  isCurrent: boolean;
  label: string;
  level: DayLevel;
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
