import { useRouterState } from "@tanstack/react-router";

import { DEFAULT_CALENDAR_SYMBOLS } from "../../components/calendar-events/event-glyphs/calendar-symbols.constants";
import { DEFAULT_TIMELINE_SCALE } from "../use-layout-params/layout-names.constants";
import { useLayoutParams } from "../use-layout-params/use-layout-params";
import { readLayoutParameters } from "../use-layout-params/use-layout-params.utilities";
import { useSkyfieldSettings } from "../use-skyfield/hooks/use-skyfield-settings/use-skyfield-settings";

import type { UseCalendarDisplayResult } from "./use-calendar-display.types";

// 🧩 Hook

/** How the calendar looks as the link sets it, the skyfield's settings, and handlers writing changes back to the link. */
export function useCalendarDisplay(timeZone: string): UseCalendarDisplayResult {
  // 🪝 Hooks
  const search = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) => readLayoutParameters(state.location.search),
    structuralSharing: true,
  });
  const handlers = useLayoutParams(timeZone);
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
