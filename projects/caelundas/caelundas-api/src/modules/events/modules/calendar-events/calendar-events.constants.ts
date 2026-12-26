// 🔐 Private Constants

// 🔑 Public Constants

/** GraphQL description for the filtering argument. */
export const CALENDAR_EVENTS_FILTERING_DESCRIPTION =
  "Top-level filter rules and nested groups, joined with AND.";

/** GraphQL description for the grouping argument. */
export const CALENDAR_EVENTS_GROUPING_DESCRIPTION =
  "Grouping levels of attribute or time keys, all evaluated together.";

/** GraphQL description for the sorting argument. */
export const CALENDAR_EVENTS_SORTING_DESCRIPTION =
  "Sort levels for events or groups. A field is group, name, count, duration, start, end, an attribute key or, for groups, a metric slug.";

/** GraphQL description for the selection argument. */
export const CALENDAR_EVENTS_SELECTION_DESCRIPTION =
  "Names of event columns, attribute keys and metric slugs to answer.";

/** GraphQL description for the pagination argument. */
export const CALENDAR_EVENTS_PAGINATION_DESCRIPTION =
  "One-based page number and page size for groups or events.";
