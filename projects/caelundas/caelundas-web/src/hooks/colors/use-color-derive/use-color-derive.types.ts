import type { OklchColor } from "../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";

// 🏷️ Types

/**
 * Derives a child's color from its parent's, and reads colors as oklch.
 */
export interface UseColorDeriveResult {
  /**
   * Derives a child's color from its parent's: the hue spread across siblings by index, lightness and chroma stepped.
   */
  deriveChildColor: (
    parent: Readonly<OklchColor>,
    position: Readonly<{ depth: number; index: number; siblingCount: number }>,
  ) => string;
  /**
   * Reads a color as oklch: an `oklch(L C H)` this module wrote, or a `#rrggbb` color code.
   */
  readOklch: (color: string) => OklchColor;
  // TODO: Declare what the hook returns.
}
