import { toAllDaySearch } from "../../../../../components/layouts/week/components/calendar-all-day/calendar-all-day.utilities";

import type { CalendarSymbols } from "../../../../../components/events/event-glyphs/calendar-symbols.types";
import type { AllDayMode } from "../../../../../components/layouts/week/components/calendar-all-day/calendar-all-day.types";
import type { LayoutChange } from "../../use-layout-params.types";

// 🌎 Public Functions

/**
 * The link change for the all-day row: the groups stand for none.
 */
export function toAllDayChange(mode: AllDayMode): LayoutChange {
  return { "layout.ad": toAllDaySearch(mode) };
}

/**
 * The link change for the colors: on is the default, so it leaves the key out.
 */
export function toColorsChange(enabled: boolean): LayoutChange {
  return { "layout.colors": enabled ? undefined : false };
}

/**
 * The link change for the symbols: the icons stand for none.
 */
export function toSymbolsChange(symbols: CalendarSymbols): LayoutChange {
  return { "layout.symbols": symbols === "emojis" ? "emojis" : undefined };
}
