import type { OklchColor } from "../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";

// 🏷️ Types

/**
 * What calendar color derive gives.
 */
export interface UseCalendarColorDeriveResult {
  /**
   * Derives a child's color from its parent's: the hue spread across.
   */
  deriveChildColor: (
    parent: Readonly<OklchColor>,
    position: Readonly<{ depth: number; index: number; siblingCount: number }>,
  ) => string;
  /**
   * Reads a color as oklch: an `oklch(L C H)` this module.
   */
  readOklch: (color: string) => OklchColor;
}
