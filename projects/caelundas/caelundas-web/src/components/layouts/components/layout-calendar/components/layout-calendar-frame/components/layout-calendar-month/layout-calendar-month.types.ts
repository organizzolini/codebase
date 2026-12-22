// 🏷️ Types

/**
 * The days a month draws, by week, and its own ends.
 */
export interface MonthGrid {
  firstDay: string;
  lastDay: string;
  weeks: string[][];
}
