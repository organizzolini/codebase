import type { LayoutName } from "../../../hooks/use-layout-params/layout-names.types";
import type { ConstellationListing } from "../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldOverrides } from "../../../hooks/use-skyfield/use-skyfield.types";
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
  layout: LayoutName;
  /**
   * The constellations the sky can draw.
   */
  listing: readonly ConstellationListing[];
  sky: SkyfieldOverrides;
  symbols: CalendarSymbols;
}
