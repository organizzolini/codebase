import type { CalendarEmptiness } from "../../hooks/use-grouped-emptiness/calendar-loader.types";

// 🏷️ Types

/**
 * Emptiness kinds shown with just a title and sentence.
 */
export type PlainEmptiness = Exclude<CalendarEmptiness["kind"], "range">;
