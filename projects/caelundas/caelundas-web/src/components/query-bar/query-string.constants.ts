import { z } from "zod";

import type { LayoutName } from "./components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { DisplaySlug } from "./components/layout-strips/components/layout-strip/hooks/use-layout-parameters/use-layout-parameters.types";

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

/** The link's `group`: each level the slugs it groups by, outermost first. */
export const groupSchema = z
  .array(z.array(z.string().min(1)).min(1).max(256))
  .min(1)
  .max(16);

/** Joins a tag's id and its row's path in a menu. */
export const ROW_PATH_SEPARATOR = "@@";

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
