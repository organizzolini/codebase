import type { SortKey } from "../../../../../graphql/generated/operations";
import type { QuerySortKey, QuerySortLevel } from "./sort-strip.types";

// 🔐 Private Constants

// 🔑 Public Constants

export const TITLE = "Sort";

/**
 * What groups can be ordered by, with what each orders.
 */
export const SORT_OPTIONS = [
  {
    description:
      "Each group's place among its siblings as its tag is meant to read; times and durations in their own order.",
    icon: "list-ordered",
    key: "ORDER",
    label: "Tag order",
  },
  {
    description: "Alphabetical by the group's name.",
    icon: "arrow-down-a-z",
    key: "NAME",
    label: "Name",
  },
  {
    description: "By how many events the group holds.",
    icon: "hash",
    key: "COUNT",
    label: "Count",
  },
  {
    description: "By how long the event, or the group's events, last.",
    icon: "timer",
    key: "DURATION",
    label: "Duration",
  },
  {
    description: "By when the event, or the group's first, starts.",
    icon: "calendar-arrow-down",
    key: "START",
    label: "Start",
  },
  {
    description: "By when the event, or the group's first, ends.",
    icon: "calendar-arrow-up",
    key: "END",
    label: "End",
  },
] as const;

/** Marks a tag sort in the list. */
export const TAG_SORT_PREFIX = "by:";

/** The row holding the tag roots without a tag order. */
export const TAG_SORT_PARENT = `${TAG_SORT_PREFIX}tag:*`;

/** The row holding the measurable keys and the chart metrics. */
export const METRICS_PARENT = "metrics";

/** Marks a metric sort in the list. */
export const METRIC_SORT_PREFIX = "metric:";

/** The default sort: each group's tag order, first to last. */
export const DEFAULT_SORTS: readonly QuerySortLevel[] = [
  { sortDirection: "ASC", sortKey: "ORDER" },
];

/** The name of the default sort. */
export const DEFAULT_SORT_LABEL = "Tag order";

/** The branches the Sort list first opens. */
export const SORT_EXPANDED = ["ORDER", TAG_SORT_PARENT, METRICS_PARENT];

/** The API's key for each of the web's. */
export const API_KEYS: Readonly<Record<QuerySortKey, SortKey>> = {
  COUNT: "METRIC",
  DURATION: "METRIC",
  END: "METRIC",
  METRIC: "METRIC",
  NAME: "METRIC",
  ORDER: "TAG",
  START: "METRIC",
  TAG: "TAG",
};

/** The metric slug of each key that orders by a measure. */
export const METRIC_SLUGS: Readonly<Partial<Record<QuerySortKey, string>>> = {
  COUNT: "count",
  DURATION: "duration",
  END: "end",
  NAME: "name",
  START: "start",
};
