import { toAllDaySearch } from "../../../../../../../../../layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.utilities";
import { useDisplayQuery } from "../use-display-query/use-display-query";

import type { CalendarSymbols } from "../../../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { AllDayMode } from "../../../../../../../../../layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { DisplayQueryValue } from "../use-display-query/use-display-query.types";
import type { UseDisplayingResult } from "./use-displaying.types";

// 🧩 Hook

/**
 * Writes the calendar's look in place, so a change of color or symbols does not fill the history.
 */
export function useDisplaying(): UseDisplayingResult {
  // 🪝 Hooks
  const { onChange: write } = useDisplayQuery();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleAllDayModeChange: (mode) => {
      write(toAllDayChange(mode));
    },
    handleColorsChange: (enabled) => {
      write(toColorsChange(enabled));
    },
    handleSymbolsChange: (symbols) => {
      write(toSymbolsChange(symbols));
    },
  };
}

// 🔏 Private Functions

/**
 * The link change for the all-day row: the groups stand for none.
 */
function toAllDayChange(mode: AllDayMode): Partial<DisplayQueryValue> {
  return { "layout.ad": toAllDaySearch(mode) };
}

/**
 * The link change for the colors: on is the default, so it leaves the key out.
 */
function toColorsChange(enabled: boolean): Partial<DisplayQueryValue> {
  return { "layout.colors": enabled ? undefined : false };
}

/**
 * The link change for the symbols: the icons stand for none.
 */
function toSymbolsChange(symbols: CalendarSymbols): Partial<DisplayQueryValue> {
  return { "layout.symbols": symbols === "emojis" ? "emojis" : undefined };
}
