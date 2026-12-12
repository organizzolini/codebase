import type { OklchColor } from "../../../../../../hooks/use-calendar-colorings/hooks/use-calendar-color-schemes/calendar-color-schemes.types";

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
