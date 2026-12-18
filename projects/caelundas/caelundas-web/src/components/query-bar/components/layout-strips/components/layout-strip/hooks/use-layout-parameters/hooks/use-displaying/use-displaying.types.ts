import type { CalendarSymbols } from "../../../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { AllDayMode } from "../../../../../../../../../layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.types";

// 🏷️ Types

/**
 * The handlers that write the look.
 */
export interface UseDisplayingResult {
  /** Sets how the all-day row shows. */
  handleAllDayModeChange: (mode: AllDayMode) => void;
  /** Turns the colors on or off. */
  handleColorsChange: (enabled: boolean) => void;
  /** Picks the symbols drawn. */
  handleSymbolsChange: (symbols: CalendarSymbols) => void;
}
