import type { TimeLabelLevel } from "./hooks/use-time-label-levels/use-time-label-levels.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The level a click on a label opens, by the level it is on; levels without one open nothing.
 */
export const CLICK_TARGETS: Partial<Record<TimeLabelLevel, TimeLabelLevel>> = {
  day: "week",
  month: "week",
  week: "day",
};
