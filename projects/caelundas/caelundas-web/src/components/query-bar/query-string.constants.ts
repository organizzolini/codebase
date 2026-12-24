import { createElement } from "react";
import { z } from "zod";

import { TagIcon } from "../calendar-page/components/index-calendar/components/tag-icon/tag-icon";

import type { LayoutName } from "./hooks/use-layout-parameters/layout-names.types";
import type { DisplaySlug } from "./hooks/use-layout-parameters/use-layout-parameters.types";
import type {
  QueryAttribute,
  QueryFoldableStrip,
} from "@codebase/presentation";

// 🔐 Private Constants

// 🔑 Public Constants

/** The foldable strips, in link order. */
export const FOLDABLE_STRIPS = [
  "display",
  "select",
  "group",
  "sort",
  "filter",
] as const satisfies readonly QueryFoldableStrip[];

/** The rows a page of the table can hold. */
export const PAGE_SIZES = [100, 250, 500, 1000] as const;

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

/** What the link's `display` can name. */
export const DISPLAY_SLUGS = [
  "colors",
  "compare",
  "emojis",
  "all-day-contracted",
  "all-day-expanded",
] as const;

/** The all-day names, of which a link holds one at most. */
export const ALL_DAY_SLUGS: ReadonlySet<string> = new Set<DisplaySlug>([
  "all-day-contracted",
  "all-day-expanded",
]);

/** The displays the month, week and day offer. */
const CALENDAR_DISPLAYS: readonly DisplaySlug[] = [
  "emojis",
  "colors",
  "all-day-contracted",
  "all-day-expanded",
];

/** The link's `display`: each name once, and one all-day state at most. */
export const displaySchema = z
  .array(z.enum(DISPLAY_SLUGS))
  .refine(
    (slugs) =>
      new Set(slugs).size === slugs.length &&
      slugs.filter((slug) => ALL_DAY_SLUGS.has(slug)).length <= 1,
    "Each display once, and one all-day state at most.",
  );

/** The displays each layout offers. */
export const OFFERED_DISPLAYS: Readonly<
  Record<LayoutName, readonly DisplaySlug[]>
> = {
  "calendar-day": CALENDAR_DISPLAYS,
  "calendar-month": CALENDAR_DISPLAYS,
  "calendar-week": CALENDAR_DISPLAYS,
  charts: ["emojis", "colors", "compare"],
  skyfield: ["emojis"],
  table: ["emojis", "colors"],
  timeline: ["emojis", "colors"],
  totals: ["emojis", "colors", "compare"],
};

/** The Display menu's rows, in order, with what each does. */
export const DISPLAY_OPTIONS = [
  {
    icon: "smile",
    keywords: ["Symbols", "Glyphs"],
    name: "Emojis",
    note: "Draw bodies and signs as emojis rather than glyphs.",
    slug: "emojis",
  },
  {
    icon: "palette",
    name: "Colors",
    note: "Color events by their first group.",
    slug: "colors",
  },
  {
    icon: "git-compare-arrows",
    name: "Compare to previous period",
    note: "Show each metric's change from the period before.",
    slug: "compare",
  },
  {
    icon: "shapes",
    name: "All-day icons",
    note: "Shrink the all-day rows to one row of icons.",
    slug: "all-day-contracted",
  },
  {
    icon: "rectangle-horizontal",
    name: "All-day cards",
    note: "Open every event of the all-day rows as a card.",
    slug: "all-day-expanded",
  },
] as const;

/** How the Display menu searches. */
export const DISPLAY_MENUS = {
  noteBranches: true,
  pickOnEnter: true,
  placeholder: "Search displays...",
} as const;

/** How the skyfield's menus take picks. */
export const SKYFIELD_MENUS = {
  noteBranches: true,
  pickOnEnter: true,
} as const;

/** How the Select, Group and Sort menus take and show picks. */
export const PICKER_MENUS = {
  noteBranches: true,
  pickOnEnter: true,
  revealPicks: true,
} as const;

/** How the Filter menus search and open. */
export const FILTER_MENUS = {
  ...PICKER_MENUS,
  placeholder: "Filter by...",
} as const;

/** How the Group menu searches. */
export const GROUP_MENUS = {
  ...PICKER_MENUS,
  placeholder: "Group by...",
} as const;

/** How the Sort menu searches. */
export const SORT_MENUS = {
  ...PICKER_MENUS,
  placeholder: "Sort by...",
} as const;

/** Why the comparison cannot be ticked while grouped by dates. */
export const COMPARE_UNAVAILABLE_NOTE =
  "Not available while grouped by dates: the period before has different ones.";

/**
 * A metric sort: hyphens, no underscore.
 */
export const METRIC_SORT_PATTERN = /^events$|^[^_]*-[^_]*$/u;

/** The sort fields the calendar names itself, not tag or metric. */
export const SORT_KEYS: ReadonlySet<string> = new Set([
  "count",
  "duration",
  "end",
  "group",
  "name",
  "start",
]);

/** The comparisons a number takes, in the order offered. */
export const COMPARISONS = [
  "EQ",
  "NEQ",
  "GT",
  "GTE",
  "LT",
  "LTE",
  "BETWEEN",
  "NOT_BETWEEN",
] as const;

/** The comparisons a number takes, as the API names them. */
export const numberOperatorSchema = z.enum(COMPARISONS);

/** The filter's field of the days shown. */
export const DATE_FIELD = "date";

/** The most days the table, Charts and Totals show at once. */
export const MAXIMUM_DAYS = 366;

/** The duration's, which a new rule opens as "is at least". */
export const DURATION_OPERATORS = [
  "GTE",
  ...COMPARISONS.filter((operator) => operator !== "GTE"),
] as const;

/** The most entries the API takes in a list: a level, a filter, a rule's values. */
export const MAXIMUM_ENTRIES = 256;

/** The link's `group`: each level the slugs it groups by, outermost first. */
export const groupSchema = z
  .array(z.array(z.string().min(1)).min(1).max(MAXIMUM_ENTRIES))
  .min(1)
  .max(16);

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

/** The weekdays from Sunday, the API's numbering, each with its planet. */
export const WEEKDAYS: readonly (readonly [string, string])[] = [
  ["Sunday", "The Sun's day"],
  ["Monday", "The Moon's day"],
  ["Tuesday", "Mars's day"],
  ["Wednesday", "Mercury's day"],
  ["Thursday", "Jupiter's day"],
  ["Friday", "Venus's day"],
  ["Saturday", "Saturn's day"],
];

/** The names of the days of the week, by number. */
export const WEEKDAY_LABELS: readonly string[] = WEEKDAYS.map(
  ([label]) => label,
);

export const EVENT_COUNT_FORMAT = new Intl.PluralRules("en-US");

/** The noun after a count of events, by plural category. */
export const EVENT_COUNT_NOUNS: Readonly<Record<Intl.LDMLPluralRule, string>> =
  {
    few: "events",
    many: "events",
    one: "event",
    other: "events",
    two: "events",
    zero: "events",
  };

/** The fields read from event columns, as the Filter menu lists them. */
export const DERIVED_FILTERS: readonly QueryAttribute[] = [
  {
    discrete: {
      options: WEEKDAYS.map(([name, note], index) => ({
        name,
        note,
        slug: String(index),
      })),
    },
    icon: createElement(TagIcon, { name: "calendar-check" }),
    name: "Weekday",
    note: "The day of the week an event starts, in its own time zone",
    slug: "weekday",
    strips: ["filter"],
  },
  {
    continuous: {
      kind: "number",
      maximum: 23,
      minimum: 0,
      operators: COMPARISONS,
      step: 1,
    },
    icon: createElement(TagIcon, { name: "clock" }),
    name: "Hour",
    note: "The hour an event starts, from 0 to 23; a range includes both ends",
    slug: "hour",
    strips: ["filter"],
  },
  {
    continuous: {
      kind: "number",
      minimum: 0,
      operators: DURATION_OPERATORS,
    },
    icon: createElement(TagIcon, { name: "hourglass" }),
    name: "Duration (minutes)",
    note: "Whole minutes from start to end, 0 for an instant; a range includes both ends",
    slug: "duration-minutes",
    strips: ["filter"],
  },
  {
    continuous: { kind: "text", operators: ["CONTAINS"] },
    icon: createElement(TagIcon, { name: "text-search" }),
    name: "Text",
    note: "The summary and description",
    slug: "text",
    strips: ["filter"],
  },
];
