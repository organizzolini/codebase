import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The columns every event has, with what each shows.
 */
export const COLUMN_OPTIONS = [
  { icon: "text", name: "Name", note: "The event's name.", slug: "name" },
  {
    icon: "calendar-arrow-down",
    name: "Start",
    note: "When the event starts.",
    slug: "start",
  },
  {
    icon: "calendar-arrow-up",
    name: "End",
    note: "When the event ends.",
    slug: "end",
  },
  {
    icon: "timer",
    name: "Duration",
    note: "How long the event lasts.",
    slug: "duration",
  },
] as const;

/** The column names, which no tag or metric takes. */
export const COLUMN_NAMES: ReadonlySet<string> = new Set(
  COLUMN_OPTIONS.map((column) => column.slug),
);

/**
 * Sort fields that are a metric's alone: tag keys hold no hyphen.
 */
export const METRIC_SORT_PATTERN = /^events$|-/u;

/** The sort fields the calendar names itself, not tag or metric. */
export const SORT_KEYS: ReadonlySet<string> = new Set([
  "count",
  "duration",
  "end",
  "group",
  "name",
  "start",
]);

/** The link's `sort` levels, spelled as the API takes them. */
export const sortSchema = z.array(
  z.strictObject({
    field: z.string().min(1),
    order: z.enum(["ASCENDING", "DESCENDING"]),
  }),
);

/** What groups can be ordered by, with each one's icon and note. */
export const SORT_OPTIONS = [
  {
    icon: "list-ordered",
    name: "Tag order",
    note: "Each group's place among its siblings as its tag is meant to read; times and durations in their own order.",
    slug: "group",
  },
  {
    icon: "arrow-down-a-z",
    name: "Name",
    note: "Alphabetical by the group's name.",
    slug: "name",
  },
  {
    icon: "hash",
    name: "Count",
    note: "By how many events the group holds.",
    slug: "count",
  },
  {
    icon: "timer",
    name: "Duration",
    note: "By how long the event, or the group's events, last.",
    slug: "duration",
  },
  {
    icon: "calendar-arrow-down",
    name: "Start",
    note: "By when the event, or the group's first, starts.",
    slug: "start",
  },
  {
    icon: "calendar-arrow-up",
    name: "End",
    note: "By when the event, or the group's first, ends.",
    slug: "end",
  },
] as const;
