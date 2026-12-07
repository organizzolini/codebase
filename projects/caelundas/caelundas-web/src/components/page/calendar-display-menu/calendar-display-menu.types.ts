import type { LayoutName } from "../../../hooks/layout/use-layout-parameters/layout-names.types";
import type { ConstellationListing } from "../../../hooks/skyfield/use-skyfield/skyfield.types";
import type { SkyfieldOverrides } from "../../../hooks/skyfield/use-skyfield/use-skyfield.types";
import type { CalendarSymbols } from "../../events/event-glyphs/calendar-symbols.types";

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
