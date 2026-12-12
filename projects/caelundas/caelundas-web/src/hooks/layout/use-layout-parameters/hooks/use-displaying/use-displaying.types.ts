import type { CalendarSymbols } from "../../../../../components/events/event-glyphs/calendar-symbols.types";
import type { AllDayMode } from "../../../../../components/layouts/layout-calendar-week/components/calendar-all-day/calendar-all-day.types";

// 🏷️ Types

/**
 * The handlers that write the look.
 */
export interface UseDisplayingResult {
  handleAllDayModeChange: (mode: AllDayMode) => void;
  handleColorsChange: (enabled: boolean) => void;
  handleSymbolsChange: (symbols: CalendarSymbols) => void;
}
