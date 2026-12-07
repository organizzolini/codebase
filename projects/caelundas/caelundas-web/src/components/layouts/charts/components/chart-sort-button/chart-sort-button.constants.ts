import type { UrlSort } from "../../../../calendar/events-calendar/calendar-search.schemas";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * How each way of sorting is said.
 */
export const SORT_DIRECTIONS: Readonly<Record<UrlSort["direction"], string>> = {
  asc: "ascending",
  desc: "descending",
};
