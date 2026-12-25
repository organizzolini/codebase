import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type {
  DerivedEdge,
  DerivedGroupDefinition,
  DerivedPeriodId,
  TagIndex,
} from "./event-groups.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Periods in picker order, longest first.
 */
export const DERIVED_PERIOD_ORDER: readonly DerivedPeriodId[] = [
  "century",
  "decade",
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
  century: "calendar-fold",
  day: "calendar-1",
  decade: "calendar-range",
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
    century: "Century",
    day: "Day",
    decade: "Decade",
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
  century: "The century an event {verb} in",
  day: "The day an event {verb} on",
  decade: "The decade an event {verb} in",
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
  end: {
    description: "Periods of when an event ends.",
    icon: "circle-stop",
    label: "End",
    prefix: "end_",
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
 * Derived fields: Start, then End periods.
 */
export const DERIVED_GROUPS: readonly DerivedGroupDefinition[] = (
  ["start", "end"] as const
).flatMap((edge) =>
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
);

/**
 * The lucide icon of each derived field, by id.
 */
export const DERIVED_GROUP_ICONS: Readonly<Record<string, string>> =
  Object.fromEntries(DERIVED_GROUPS.map((group) => [group.id, group.icon]));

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

/** An empty client tag index, used for purely derived time levels. */
export const EMPTY_TAG_INDEX: TagIndex = {
  fieldByValue: new Map(),
  nodes: new Map(),
};

/** Canonical derived time-period ids across start and end. */
export const TIME_PERIOD_IDS: readonly string[] = DERIVED_GROUPS.map(
  (group) => group.id,
);

/** Set of canonical derived time-period ids for fast membership checks. */
export const TIME_PERIOD_SET: ReadonlySet<string> = new Set(TIME_PERIOD_IDS);

/** Milliseconds in one UTC calendar day. */
export const MILLISECONDS_PER_DAY = 86_400_000;

/** Days in one calendar week. */
export const DAYS_PER_WEEK = 7;

/** Hours on a twelve-hour clock. */
export const HOURS_PER_HALF_DAY = 12;

/** Cached `YYYY-MM-DD` formatters keyed by IANA timezone. */
export const LOCAL_DAY_FORMATS = new Map<string, Intl.DateTimeFormat>();

/** Cached `0..23` hour formatters keyed by IANA timezone. */
export const LOCAL_HOUR_FORMATS = new Map<string, Intl.DateTimeFormat>();

/** Valid value patterns for derived time keys, keyed by period name. */
export const TIME_KEY_VALUE_PATTERNS: Readonly<Record<string, RegExp>> = {
  century: /^\d{2}00$/u,
  day: /^\d{4}_(0[1-9]|1[0-2])_(0[1-9]|[12]\d|3[01])$/u,
  decade: /^\d{3}0$/u,
  hour: /^([01]\d|2[0-3])$/u,
  month: /^\d{4}_(0[1-9]|1[0-2])$/u,
  week: /^\d{4}_(0[1-9]|1[0-2])_(0[1-9]|[12]\d|3[01])$/u,
  weekday: /^[0-6]$/u,
  year: /^\d{4}$/u,
};

/**
 * The field naming the tags as a whole.
 */
export const ALL_TAGS_FIELD = "tags";

/** The grouping of a link naming none, always the same list. */
export const NO_LEVELS: readonly (readonly string[])[] = [];
