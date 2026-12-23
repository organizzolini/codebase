import type { LayoutName } from "../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type {
  CoveredPeriod,
  DerivedEdge,
  DerivedGroupDefinition,
  DerivedPeriodId,
  TagTree,
} from "./event-groups.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The most levels the strip nests; the API takes 16.
 */
export const MAXIMUM_GROUP_LEVELS = 3;

/**
 * The deepest a tag grouping may reach beneath its root.
 */
export const MAXIMUM_GROUP_DEPTH = 16;

/**
 * Periods in picker order, longest first.
 */
export const DERIVED_PERIOD_ORDER: readonly DerivedPeriodId[] = [
  "year",
  "month",
  "week",
  "day",
  "weekday",
  "hour",
];

/**
 * The lucide icon the picker draws beside each period.
 */
export const DERIVED_PERIOD_ICONS: Readonly<Record<DerivedPeriodId, string>> = {
  day: "calendar-1",
  hour: "clock",
  month: "calendar-days",
  week: "calendar-clock",
  weekday: "calendar-check",
  year: "calendar",
};

/**
 * What the picker calls each period.
 */
export const DERIVED_PERIOD_LABELS: Readonly<Record<DerivedPeriodId, string>> =
  {
    day: "Day",
    hour: "Hour",
    month: "Month",
    week: "Week",
    weekday: "Weekday",
    year: "Year",
  };

/**
 * What each period groups by, with a verb placeholder.
 */
export const DERIVED_PERIOD_DESCRIPTIONS: Readonly<
  Record<DerivedPeriodId, string>
> = {
  day: "The day an event {verb} on",
  hour: "The hour of the day an event {verb} in",
  month: "The month an event {verb} in",
  week: "The week, Sunday to Saturday, an event {verb} in",
  weekday: "The day of the week an event {verb} on",
  year: "The year an event {verb} in",
};

/**
 * Event times read, and each one's folder beneath Date.
 */
export const DERIVED_EDGES: Readonly<
  Record<
    DerivedEdge,
    {
      description: string;
      icon: string;
      label: string;
      prefix: string;
      value: string;
    }
  >
> = {
  during: {
    description: "Periods an event covers.",
    icon: "calendar-range",
    label: "During",
    prefix: "during-",
    value: "edge:during",
  },
  end: {
    description: "Periods of when an event ends.",
    icon: "circle-stop",
    label: "End",
    prefix: "end-",
    value: "edge:end",
  },
  start: {
    description: "Periods of when an event starts.",
    icon: "circle-play",
    label: "Start",
    prefix: "",
    value: "edge:start",
  },
};

/**
 * The verb each instant edge's period descriptions read with.
 */
export const EVENT_TIME_VERBS: Readonly<Record<"end" | "start", string>> = {
  end: "ends",
  start: "starts",
};

/**
 * The periods a During group covers, in picker order.
 */
export const DURING_PERIODS: readonly CoveredPeriod[] = [
  "year",
  "month",
  "week",
  "day",
];

/**
 * What each During period covers, as the API describes it.
 */
export const DURING_PERIOD_DESCRIPTIONS: Readonly<
  Record<CoveredPeriod, string>
> = {
  day: "The days an event covers",
  month: "The months an event covers",
  week: "The weeks, Sunday to Saturday, an event covers",
  year: "The years an event covers",
};

/**
 * Derived fields: During periods, then Start, then End periods.
 */
export const DERIVED_GROUPS: readonly DerivedGroupDefinition[] = [
  ...DURING_PERIODS.map((period) => ({
    description: DURING_PERIOD_DESCRIPTIONS[period],
    edge: "during" as const,
    icon: DERIVED_PERIOD_ICONS[period],
    id: `${DERIVED_EDGES.during.prefix}${period}`,
    label: `${DERIVED_EDGES.during.label} / ${DERIVED_PERIOD_LABELS[period]}`,
    period,
    periodLabel: DERIVED_PERIOD_LABELS[period],
  })),
  ...(["start", "end"] as const).flatMap((edge) =>
    DERIVED_PERIOD_ORDER.map((period) => ({
      description: DERIVED_PERIOD_DESCRIPTIONS[period].replace(
        "{verb}",
        EVENT_TIME_VERBS[edge],
      ),
      edge,
      icon: DERIVED_PERIOD_ICONS[period],
      id: `${DERIVED_EDGES[edge].prefix}${period}`,
      label: `${DERIVED_EDGES[edge].label} / ${DERIVED_PERIOD_LABELS[period]}`,
      period,
      periodLabel: DERIVED_PERIOD_LABELS[period],
    })),
  ),
];

/**
 * The lucide icon of each derived field, by id.
 */
export const DERIVED_GROUP_ICONS: Readonly<Record<string, string>> =
  Object.fromEntries(DERIVED_GROUPS.map((group) => [group.id, group.icon]));

/**
 * The default grouping's name.
 */
export const DEFAULT_GROUP_LABEL = "Tags";

/**
 * The field of a level over every tag root.
 */
export const ALL_TAGS_FIELD = "tags";

/**
 * Marks a root's whole level, apart from its root tag's row.
 */
export const LEVEL_VALUE_PREFIX = "level:";

/**
 * Each derived field's definition, by id.
 */
export const DERIVED_GROUPS_BY_ID: ReadonlyMap<string, DerivedGroupDefinition> =
  new Map(DERIVED_GROUPS.map((group) => [group.id, group]));

/**
 * Layouts that already divide events by date.
 */
export const DATED_LAYOUTS: ReadonlySet<LayoutName> = new Set([
  "calendar-day",
  "calendar-month",
  "calendar-week",
]);

/**
 * Periods that repeat inside every larger one, such as weekdays.
 */
export const RECURRING_PERIODS: ReadonlySet<DerivedPeriodId> = new Set([
  "hour",
  "weekday",
]);

/** An empty client tag tree, used for purely derived time levels. */
export const EMPTY_TAG_TREE: TagTree = {
  ancestors: new Map(),
  nodes: new Map(),
};

/** Canonical derived time-period ids across start, end, during, and duration. */
export const TIME_PERIOD_IDS: readonly string[] = [
  "year",
  "month",
  "week",
  "day",
  "weekday",
  "hour",
  "end_year",
  "end_month",
  "end_week",
  "end_day",
  "end_weekday",
  "end_hour",
  "during_year",
  "during_month",
  "during_week",
  "during_day",
  "duration",
];

/** Set of canonical derived time-period ids for fast membership checks. */
export const TIME_PERIOD_SET: ReadonlySet<string> = new Set(TIME_PERIOD_IDS);

/** Closed minute bounds of each duration bucket key. */
export const DURATION_BUCKETS: readonly {
  maximum: number;
  minimum: number;
  value: string;
}[] = [
  { maximum: 0, minimum: 0, value: "instant" },
  { maximum: 59, minimum: 1, value: "minutes" },
  { maximum: 1439, minimum: 60, value: "hours" },
  { maximum: 10_079, minimum: 1440, value: "days" },
  { maximum: 43_199, minimum: 10_080, value: "weeks" },
  { maximum: Infinity, minimum: 43_200, value: "months" },
];

/** Milliseconds in one UTC calendar day. */
export const MILLISECONDS_PER_DAY = 86_400_000;

/** Days in one calendar week. */
export const DAYS_PER_WEEK = 7;

/** Hours on a twelve-hour clock. */
export const HOURS_PER_HALF_DAY = 12;

/** Natural numeric collator matching API tag path ordering. */
export const TAG_KEY_COLLATOR = new Intl.Collator("en-US", { numeric: true });

/** Cached `YYYY-MM-DD` formatters keyed by IANA timezone. */
export const LOCAL_DAY_FORMATS = new Map<string, Intl.DateTimeFormat>();

/** Cached `0..23` hour formatters keyed by IANA timezone. */
export const LOCAL_HOUR_FORMATS = new Map<string, Intl.DateTimeFormat>();

/** Valid value patterns for derived time keys, keyed by period name. */
export const TIME_KEY_VALUE_PATTERNS: Readonly<Record<string, RegExp>> = {
  day: /^\d{4}_(0[1-9]|1[0-2])_(0[1-9]|[12]\d|3[01])$/u,
  duration: /^(instant|minutes|hours|days|weeks|months)$/u,
  hour: /^([01]\d|2[0-3])$/u,
  month: /^\d{4}_(0[1-9]|1[0-2])$/u,
  week: /^\d{4}_(0[1-9]|1[0-2])_(0[1-9]|[12]\d|3[01])$/u,
  weekday: /^[0-6]$/u,
  year: /^\d{4}$/u,
};
