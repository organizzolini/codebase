import { createContext } from "react";

import type { CalendarSymbols } from "./calendar-symbols.types";

// 🔐 Private Constants

// 🔑 Public Constants

export const DEFAULT_CALENDAR_SYMBOLS: CalendarSymbols = "glyphs";

/**
 * Passes the symbol style to the pills drawing them.
 */
export const CalendarSymbolsContext = createContext<CalendarSymbols>(
  DEFAULT_CALENDAR_SYMBOLS,
);
