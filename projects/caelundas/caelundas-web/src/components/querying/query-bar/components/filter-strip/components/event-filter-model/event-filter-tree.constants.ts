import type { EventFilterQuery } from "./event-filters.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The tree the builder starts from when the link holds no filter.
 */
export const EMPTY_EVENT_FILTER: EventFilterQuery = {
  combinator: "and",
  id: "filter",
  rules: [],
  type: "group",
};
