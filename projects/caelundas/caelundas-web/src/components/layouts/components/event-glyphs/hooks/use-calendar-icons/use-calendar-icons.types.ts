import type { GlyphPart } from "./calendar-icons.types";

// 🏷️ Types

/**
 * What calendar icons gives.
 */
export interface UseCalendarIconsResult {
  /**
   * Splits an event's symbols into icons, one per symbol in order.
   */
  toGlyphParts: (glyphs: string, name?: string) => GlyphPart[];
}
