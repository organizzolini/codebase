import type { ColorLegendEntry } from "../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Picks colors from the palette, for tags and for values.
 */
export interface UseColorPaletteResult {
  /**
   * The color of a key from its own text, for a value with no place in a
   * legend.
   */
  hashColor: (key: string) => string;
  /**
   * The values of a derived field known ahead, each with the next color: weekdays and hours; periods have too many to list.
   */
  listValues: (field: EventGroupField) => ColorLegendEntry[];
  /**
   * The color at a position in the palette, which starts over after its last.
   */
  pickColor: (position: number) => string;
  // TODO: Declare what the hook returns.
}
