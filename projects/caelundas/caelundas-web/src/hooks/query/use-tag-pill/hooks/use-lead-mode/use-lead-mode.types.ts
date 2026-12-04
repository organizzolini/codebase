import type { CalendarSymbols } from "../../../../../components/calendar-events/event-glyphs/calendar-symbols.types";
import type { TagLead } from "../../../../../components/calendar-events/tag-pill-label/tag-pill-label.types";

// 🏷️ Types

/**
 * Picks how a tag's lead shows.
 */
export interface UseLeadModeResult {
  /**
   * How a lead is drawn: icon, glyphs or emoji.
   */
  getLeadMode: (
    lead: TagLead,
    symbols: CalendarSymbols,
  ) => "emoji" | "glyphs" | "icon";
  // TODO: Declare what the hook returns.
}
