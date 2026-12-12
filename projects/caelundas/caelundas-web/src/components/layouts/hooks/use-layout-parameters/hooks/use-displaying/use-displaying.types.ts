import type { CalendarSymbols } from "../../../../components/event-glyphs/components/calendar-symbols/calendar-symbols.types";
import type { AllDayMode } from "../../../../components/week/components/calendar-all-day/calendar-all-day.types";

// 🏷️ Types

/**
 * The handlers that write the look.
 */
export interface UseDisplayingResult {
  handleAllDayModeChange: (mode: AllDayMode) => void;
  handleColorsChange: (enabled: boolean) => void;
  handleSymbolsChange: (symbols: CalendarSymbols) => void;
}
