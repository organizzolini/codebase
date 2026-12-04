import type { GlyphPart } from "../../../components/calendar-events/event-glyphs/components/calendar-icons/calendar-icons.types";

// 🏷️ Types

/**
 * Splits an event's symbols into icons and text.
 */
export interface UseGlyphPartsResult {
  /**
   * Splits an event's symbols into icons, one per symbol in order, and text for what has no icon.
   */
  toGlyphParts: (glyphs: string, name?: string) => GlyphPart[];
  // TODO: Declare what the hook returns.
}
