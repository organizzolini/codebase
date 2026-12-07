import type {
  EventSortLevelInput,
  SortDirection,
  SortKey,
} from "../../../../../graphql/generated/operations";
import type { UrlSort } from "../../../../calendar/events-calendar/calendar-search.schemas";

// 🔐 Private Constants

// 🔑 Public Constants

/** The API's sort direction for each direction the link holds. */
export const EVENT_SORT_DIRECTIONS: Readonly<
  Record<UrlSort["direction"], SortDirection>
> = { asc: "ASC", desc: "DESC" };

/** The link's sort direction for each the API holds. */
export const URL_SORT_DIRECTIONS: Readonly<
  Record<SortDirection, UrlSort["direction"]>
> = { ASC: "asc", DESC: "desc" };

/** The API's sort key for each key the link holds. */
export const EVENT_SORT_KEYS: Readonly<Record<UrlSort["key"], SortKey>> = {
  count: "COUNT",
  duration: "DURATION",
  end: "END",
  metric: "METRIC",
  name: "NAME",
  order: "ORDER",
  start: "START",
  tag: "TAG",
};

/** The link's sort key for each key the API holds. */
export const URL_SORT_KEYS: Readonly<Record<SortKey, UrlSort["key"]>> = {
  COUNT: "count",
  DURATION: "duration",
  END: "end",
  METRIC: "metric",
  NAME: "name",
  ORDER: "order",
  START: "start",
  TAG: "tag",
};

export const TITLE = "Sort";

/** The Sort menu lists sortable tags that have tags beneath. */
export const SORT_MENU = { flag: "isSortable", leaves: false } as const;

/**
 * What groups can be ordered by, with what each orders.
 */
export const SORT_OPTIONS = [
  {
    description:
      "Each group's place among its siblings as its tag is meant to read; times and durations in their own order.",
    icon: "list-ordered",
    key: "order",
    label: "Tags",
  },
  {
    description: "Alphabetical by the group's name.",
    icon: "arrow-down-a-z",
    key: "name",
    label: "Name",
  },
  {
    description: "By how many events the group holds.",
    icon: "hash",
    key: "count",
    label: "Event count",
  },
  {
    description: "By when the event, or the group's first, starts.",
    icon: "calendar-arrow-down",
    key: "start",
    label: "Start",
  },
  {
    description: "By when the event, or the group's first, ends.",
    icon: "calendar-arrow-up",
    key: "end",
    label: "End",
  },
  {
    description: "By how long the event, or the group's events, last.",
    icon: "timer",
    key: "duration",
    label: "Duration",
  },
] as const;

/** Marks a tag sort in the list. */
export const TAG_SORT_PREFIX = "by:";

/** The row holding the tag roots without a tag order. */
export const TAG_SORT_PARENT = `${TAG_SORT_PREFIX}tag:*`;

/** Marks a metric sort in the list. */
export const METRIC_SORT_PREFIX = "metric:";

/** The default sort: each group's tag order, first to last. */
export const DEFAULT_SORTS: readonly EventSortLevelInput[] = [
  { sortDirection: "ASC", sortKey: "ORDER" },
];

/** The name of the default sort. */
export const DEFAULT_SORT_LABEL = "Tags";

/** The branches the Sort list first opens. */
export const SORT_EXPANDED = ["order", TAG_SORT_PARENT];
