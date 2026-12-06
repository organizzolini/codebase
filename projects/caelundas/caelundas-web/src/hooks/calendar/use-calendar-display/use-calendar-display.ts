import { DEFAULT_CALENDAR_SYMBOLS } from "../../../components/events/event-glyphs/calendar-symbols.constants";
import { DEFAULT_TIMELINE_SCALE } from "../../layout/use-layout-params/layout-names.constants";
import { useLayoutParams as useLayoutParameters } from "../../layout/use-layout-params/use-layout-params";
import { useSkyfieldSettings } from "../../skyfield/use-skyfield/hooks/use-skyfield-settings/use-skyfield-settings";

import type { UseCalendarDisplayResult } from "./use-calendar-display.types";

// 🧩 Hook

/** How the calendar looks as the link sets it, the skyfield's settings, and handlers writing changes back to the link. */
export function useCalendarDisplay(timeZone: string): UseCalendarDisplayResult {
  // 🪝 Hooks
  const handlers = useLayoutParameters(timeZone);
  const search = handlers.params;
  const { change, constellations, settings } = useSkyfieldSettings();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    change,
    constellations,
    handlers: {
      handleColorsChange: handlers.handleColorsChange,
      handleCompareChange: handlers.handleCompareChange,
      handleLayoutChange: handlers.handleLayoutChange,
      handleScaleChange: handlers.handleScaleChange,
      handleSymbolsChange: handlers.handleSymbolsChange,
    },
    sky: settings,
    state: {
      colors: search["layout.colors"] !== false,
      compare: search["layout.compare"] === true,
      scale: search["layout.scale"] ?? DEFAULT_TIMELINE_SCALE,
      symbols: search["layout.symbols"] ?? DEFAULT_CALENDAR_SYMBOLS,
    },
  };
}
