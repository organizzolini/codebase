import type { CalendarSymbols } from "../../../components/events/event-glyphs/calendar-symbols.types";
import type { TimelineScale } from "../../layout/use-layout-parameters/layout-names.types";
import type { UseLayoutParametersResult } from "../../layout/use-layout-parameters/use-layout-parameters.types";
import type { SkyfieldParameters } from "../../params/use-skyfield-parameters/use-skyfield-parameters.types";
import type { UseSkyfieldSettingsResult } from "../../skyfield/use-skyfield/hooks/use-skyfield-settings/use-skyfield-settings.types";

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
    UseLayoutParametersResult,
    | "handleColorsChange"
    | "handleCompareChange"
    | "handleLayoutChange"
    | "handleScaleChange"
    | "handleSymbolsChange"
  >;
  sky: UseSkyfieldSettingsResult["settings"];
  state: CalendarDisplayState;
}
