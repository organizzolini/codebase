import type { ConstellationListing } from "../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldOverrides } from "../../../hooks/use-skyfield/use-skyfield.types";
import type { LayoutName } from "../../calendar-display/events-calendar/components/layout-names/layout-names.types";
import type { CalendarSymbols } from "../../calendar-events/event-glyphs/calendar-symbols.types";

// 🏷️ Types

/**
 * Every choice the Display list reflects: what is ticked in it.
 */
export interface DisplayChoices {
  colors: boolean;
  /**
   * Whether the metric layouts compare with the period before.
   */
  compare: boolean;
  /**
   * The constellations the sky can draw.
   */
  listing: readonly ConstellationListing[];
  sky: SkyfieldOverrides;
  symbols: CalendarSymbols;
  view: LayoutName;
}
