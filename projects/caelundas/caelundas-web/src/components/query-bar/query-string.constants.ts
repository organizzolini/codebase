import { z } from "zod";

import type { EventFieldLook } from "./components/select-strip/select-strip.types";
import type { LayoutName } from "./hooks/use-layout-parameters/layout-names.types";
import type { DisplaySlug } from "./hooks/use-layout-parameters/use-layout-parameters.types";
import type { QueryFoldableStrip } from "@codebase/presentation";

// 🔐 Private Constants

// 🔑 Public Constants

/** The foldable strips, in link order. */
export const FOLDABLE_STRIPS = [
  "select",
  "group",
  "sort",
  "filter",
] as const satisfies readonly QueryFoldableStrip[];

/** The rows a page of the table can hold. */
export const PAGE_SIZES = [100, 250, 500, 1000] as const;

/** The one column that is no attribute. */
export const NAME_COLUMN = {
  icon: "text",
  name: "Name",
  note: "The event's name.",
  slug: "name",
} as const;

/** What the link's `display` can name. */
export const DISPLAY_SLUGS = [
  "colors",
  "compare",
  "emojis",
  "all-day-contracted",
  "all-day-expanded",
  "compact",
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
  "compact",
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
  "calendar-year": CALENDAR_DISPLAYS,
  charts: ["emojis", "colors", "compare", "compact"],
  skyfield: ["emojis", "compact"],
  table: ["emojis", "colors", "compact"],
  timeline: ["emojis", "colors", "compact"],
  totals: ["emojis", "colors", "compare", "compact"],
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
  plain: true,
  revealPicks: true,
} as const;

/** Why the comparison cannot be ticked while grouped by dates. */
export const COMPARE_UNAVAILABLE_NOTE =
  "Not available while grouped by dates: the period before has different ones.";

/** The filter's field of the days shown. */
export const DATE_FIELD = "date";

/** What every root of the attributes starts its slug with. */
export const ROOT_PREFIX = "root-";

/** Most attributes a sort may name, roots written out. */
export const MAXIMUM_SORTED_ATTRIBUTES = 8;

/** A link filter's nodes: 64, less the site's 19. */
export const FILTER_NODE_LIMIT = 45;

/** The most days the table, Charts and Totals show at once. */
export const MAXIMUM_DAYS = 366;

/** The API's most entries in a level, filter or rule's values. */
export const MAXIMUM_ENTRIES = 256;

/** The link's `grouping`: slugs, outermost first, and chosen headings. */
export const groupingSchema = z
  .strictObject({
    filters: z
      .array(z.string().regex(/^[^/]+\/[^/]+$/u))
      .min(1)
      .max(MAXIMUM_ENTRIES)
      .exactOptional(),
    levels: z.array(z.string().min(1)).min(1).max(16),
  })
  .refine(
    ({ filters = [], levels }) =>
      filters.every((filter) =>
        levels.includes(filter.slice(0, filter.indexOf("/"))),
      ),
    "A grouping's filters must belong to its levels.",
  )
  .refine(
    ({ levels }) => new Set(levels).size === levels.length,
    "Each group level names one attribute of its own.",
  );

/** The link's `sort` levels, spelled as the API takes them. */
export const sortSchema = z.array(
  z.strictObject({
    field: z.string().min(1),
    order: z.enum(["ASCENDING", "DESCENDING"]),
  }),
);

/** What groups can be ordered by besides an event field. */
export const SORT_OPTIONS = [
  {
    icon: "list-ordered",
    name: "Attribute order",
    note: "Each group's place among its siblings as its attribute is meant to read; times and durations in their own order.",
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
] as const;

/** How the Sort menu draws each event field, in menu order. */
export const SORT_LOOKS: readonly EventFieldLook[] = [
  [
    "duration",
    {
      icon: "timer",
      note: "By how long the event, or the group's events, last.",
    },
  ],
  [
    "start",
    {
      icon: "calendar-arrow-down",
      note: "By when the event, or the group's first, starts.",
    },
  ],
  [
    "end",
    {
      icon: "calendar-arrow-up",
      note: "By when the event, or the group's first, ends.",
    },
  ],
];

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

/** The operators whose values name what the events have. */
export const NAMING_OPERATORS: ReadonlySet<string> = new Set([
  "ALL_OF",
  "CONTAINS",
  "IS",
]);
