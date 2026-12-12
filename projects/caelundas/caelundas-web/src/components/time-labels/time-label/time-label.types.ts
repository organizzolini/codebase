import type { TimeLabelLevel } from "../../../hooks/events/use-time-label/hooks/use-time-label-levels/use-time-label-levels.types";

// 🏷️ Types

/**
 * Asks for the layout below a day, with the day as `YYYY-MM-DD`.
 */
export type DayOpener = (layout: TimeLabelLevel, day: string) => void;
