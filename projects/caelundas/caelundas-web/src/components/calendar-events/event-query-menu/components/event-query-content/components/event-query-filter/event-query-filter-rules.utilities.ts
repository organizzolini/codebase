import type { EventFilterQuery } from "../../../../../../calendar-query/calendar-filters/components/event-filter-model/event-filters.types";

// 🌎 Public Functions

/** The menu's rules ANDed in one filter, an OR of several wrapped whole. */
export function scopeFilter(
  filter: Readonly<EventFilterQuery>,
): EventFilterQuery {
  return filter.combinator === "or" && filter.rules.length > 1
    ? {
        combinator: "and",
        id: `${filter.id}-menu`,
        rules: [filter],
        type: "group",
      }
    : filter;
}

// 🔏 Private Functions
