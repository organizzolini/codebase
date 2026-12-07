import { toAllDaySearch } from "../../../../../components/layouts/week/components/calendar-all-day/calendar-all-day.utilities";
import { useLayoutWriter } from "../use-layout-writer/use-layout-writer";

import type { CalendarSymbols } from "../../../../../components/events/event-glyphs/calendar-symbols.types";
import type { AllDayMode } from "../../../../../components/layouts/week/components/calendar-all-day/calendar-all-day.types";
import type { LayoutChange } from "../../use-layout-parameters.types";
import type { UseDisplayingResult } from "./use-displaying.types";

// 🧩 Hook

/**
 * Writes the calendar's look in place, so a change of color or symbols does not fill the history.
 */
export function useDisplaying(): UseDisplayingResult {
  // 🪝 Hooks
  const { write } = useLayoutWriter();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleAllDayModeChange: (mode) => {
      write(toAllDayChange(mode), true);
    },
    handleColorsChange: (enabled) => {
      write(toColorsChange(enabled), true);
    },
    handleSymbolsChange: (symbols) => {
      write(toSymbolsChange(symbols), true);
    },
  };
}

// 🔏 Private Functions

/**
 * The link change for the all-day row: the groups stand for none.
 */
function toAllDayChange(mode: AllDayMode): LayoutChange {
  return { "layout.ad": toAllDaySearch(mode) };
}

/**
 * The link change for the colors: on is the default, so it leaves the key out.
 */
function toColorsChange(enabled: boolean): LayoutChange {
  return { "layout.colors": enabled ? undefined : false };
}

/**
 * The link change for the symbols: the icons stand for none.
 */
function toSymbolsChange(symbols: CalendarSymbols): LayoutChange {
  return { "layout.symbols": symbols === "emojis" ? "emojis" : undefined };
}
