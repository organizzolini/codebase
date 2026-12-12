import type { CalendarEmptiness } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-loader.types";

// 🏷️ Types

/**
 * Emptiness kinds shown with just a title and sentence.
 */
export type PlainEmptiness = Exclude<CalendarEmptiness["kind"], "range">;
