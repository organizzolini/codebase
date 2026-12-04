import type { EventLabel } from "../../../components/calendar-events/event-glyphs/components/calendar-glyphs/calendar-glyphs.types";

// 🏷️ Types

/**
 * Picks the symbols a card draws above its name.
 */
export interface UseCardGlyphsResult {
  /**
   * The symbols a card draws above the name: the event's own, none for a marker of several or a name alone.
   */
  getCardGlyphs: (
    label: undefined | { details?: string; name: string },
    eventLabel: EventLabel,
  ) => string | undefined;
  // TODO: Declare what the hook returns.
}
