import type { CalendarSymbols } from "../../components/calendar-events/event-glyphs/calendar-symbols.types";
import type { TimelineScale } from "../use-layout-params/layout-names.types";
import type { UseLayoutParamsResult as UseLayoutParamsResult } from "../use-layout-params/use-layout-params.types";
import type { SkyfieldParameters as SkyfieldParameters } from "../use-skyfield-params/use-skyfield-params.types";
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
  change: (next: Partial<SkyfieldParameters>) => void;
  /**
   * The constellations the sky can draw, which its figures are picked from.
   */
  constellations: UseSkyfieldSettingsResult["constellations"];
  handlers: Pick<
    UseLayoutParamsResult,
    | "handleColorsChange"
    | "handleCompareChange"
    | "handleLayoutChange"
    | "handleScaleChange"
    | "handleSymbolsChange"
  >;
  sky: UseSkyfieldSettingsResult["settings"];
  state: CalendarDisplayState;
}
