import type { EventFacet } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { TagLead } from "../../../components/calendar-events/tag-pill-label/tag-pill-label.types";

// 🏷️ Types

/**
 * Picks a tag's icon, glyph and lead for its pill.
 */
export interface UseTagPillResult {
  /**
   * The lucide slug of each root and tag that has an icon.
   */
  createTagIcons: (facets: readonly EventFacet[]) => Map<string, string>;
  /**
   * The symbol of a tag by its last two names.
   */
  getTagGlyph: (label: string) => string | undefined;
  /**
   * What leads a name: its symbol, else the icon its name implies.
   */
  getTagLead: (icon: string | undefined, label: string) => TagLead;
  // TODO: Declare what the hook returns.
}
