import type { CalendarEmptiness } from "../layouts/components/calendar-loader/calendar-loader.types";

// 🏷️ Types

/**
 * Emptiness kinds shown with just a title and sentence.
 */
export type PlainEmptiness = Exclude<CalendarEmptiness["kind"], "range">;
