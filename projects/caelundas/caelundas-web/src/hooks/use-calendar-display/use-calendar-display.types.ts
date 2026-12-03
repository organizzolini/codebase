import type { TimelineScale } from "../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { CalendarSymbols } from "../../components/calendar-events/event-glyphs/calendar-symbols.types";
import type { CalendarSearch } from "../use-calendar-search/calendar-search.types";
import type { UseCalendarSearchResult } from "../use-calendar-search/use-calendar-search.types";
import type { UseSkyfieldSettingsResult } from "../use-skyfield/hooks/use-skyfield-settings/use-skyfield-settings.types";

// 🏷️ Types

/** The link's look settings, every default filled in. */
export interface CalendarDisplayState {
  colors: boolean;
  compare: boolean;
  scale: TimelineScale;
  symbols: CalendarSymbols;
}

/** The look, skyfield settings, and handlers writing changes to the link. */
export interface UseCalendarDisplayResult {
  /**
   * Writes a change to the skyfield's settings to the link.
   */
  change: (next: Partial<CalendarSearch>) => void;
  /**
   * The constellations the sky can draw, which its figures are picked from.
   */
  constellations: UseSkyfieldSettingsResult["constellations"];
  handlers: Pick<
    UseCalendarSearchResult,
    | "handleColorsChange"
    | "handleCompareChange"
    | "handleScaleChange"
    | "handleSymbolsChange"
    | "handleViewChange"
  >;
  sky: UseSkyfieldSettingsResult["settings"];
  state: CalendarDisplayState;
}
