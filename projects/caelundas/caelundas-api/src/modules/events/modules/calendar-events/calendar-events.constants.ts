// 🔐 Private Constants

// 🔑 Public Constants

/** Zone used when the dataset holds no event. */
export const DEFAULT_TIMEZONE = "UTC";

/** Metric slugs answered directly by the SQL dataset summary path. */
export const DATASET_SUMMARY_METRIC_SLUGS = [
  "events",
  "first-start",
  "last-start",
] as const;

/** Prefix for column distinct-value metrics on groups. */
export const COLUMN_METRIC_PREFIX = "column:";

/** Prefix for per-day event counts on groups, followed by the day. */
export const DAY_METRIC_PREFIX = "day:";

/** Most days a date filter may cover when a read counts days. */
export const MAXIMUM_COUNTED_DAYS = 366;

/** Rejects counting days over no date filter or too long a one. */
export const DAYS_RANGE_MESSAGE = `Counting days needs a date filter of at most ${String(MAXIMUM_COUNTED_DAYS)} days.`;

/** Prefix for tag distinct-value metrics on groups. */
export const TAG_METRIC_PREFIX = "tag:";

/** GraphQL description for the filtering argument. */
export const CALENDAR_EVENTS_FILTERING_DESCRIPTION =
  "Top-level filter rules and nested groups, joined with AND.";

/** GraphQL description for the grouping argument. */
export const CALENDAR_EVENTS_GROUPING_DESCRIPTION =
  "Ordered grouping levels of tag or time keys; only the first level is paged.";

/** GraphQL description for the sorting argument. */
export const CALENDAR_EVENTS_SORTING_DESCRIPTION =
  "Ordered sort levels applied to events or first-level groups.";

/** GraphQL description for the selection argument. */
export const CALENDAR_EVENTS_SELECTION_DESCRIPTION =
  "Columns, tags, and metrics to include in the result.";

/** GraphQL description for the pagination argument. */
export const CALENDAR_EVENTS_PAGINATION_DESCRIPTION =
  "One-based page number and page size for groups or events.";
