import type { TimeLabelLevel } from "./hooks/use-time-label-levels/use-time-label-levels.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Level a click opens, by label level; missing levels open nothing.
 */
export const CLICK_TARGETS: Partial<Record<TimeLabelLevel, TimeLabelLevel>> = {
  day: "week",
  month: "week",
  week: "day",
};
