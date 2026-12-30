import type { FacetsGrouping } from "../../../calendar-frame/events-api.types";
import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type { AttributeIndex, DerivedPeriodId } from "./event-groups.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The lucide icon of each period, for where no glyph is drawn.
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
 * How the menus draw each event date's folder of periods.
 */
export const EVENT_TIME_LOOKS: Readonly<
  Partial<Record<string, { icon: string; note: string; verb: string }>>
> = {
  end: {
    icon: "circle-stop",
    note: "Periods of when an event ends.",
    verb: "ends",
  },
  start: {
    icon: "circle-play",
    note: "Periods of when an event starts.",
    verb: "starts",
  },
};

/**
 * The period each date group's slug names, an end's under `end-`.
 */
export const PERIODS_BY_SLUG: ReadonlyMap<string, DerivedPeriodId> = new Map(
  (
    [
      "century",
      "day",
      "decade",
      "hour",
      "month",
      "week",
      "weekday",
      "year",
    ] as const
  ).flatMap((period) => [
    [period, period],
    [`end-${period}`, period],
  ]),
);

/**
 * Layouts that already divide events by date.
 */
export const DATED_LAYOUTS: ReadonlySet<LayoutName> = new Set([
  "calendar-day",
  "calendar-month",
  "calendar-week",
  "calendar-year",
]);

/**
 * Periods that repeat inside every larger one, such as weekdays.
 */
export const RECURRING_PERIODS: ReadonlySet<DerivedPeriodId> = new Set([
  "hour",
  "weekday",
]);

/** An empty client attribute index, used for purely derived time facets. */
export const EMPTY_ATTRIBUTE_INDEX: AttributeIndex = {
  fieldByValue: new Map(),
  nodes: new Map(),
};

/** Milliseconds in one UTC calendar day. */
export const MILLISECONDS_PER_DAY = 86_400_000;

/** Hours on a twelve-hour clock. */
export const HOURS_PER_HALF_DAY = 12;

/** Cached `YYYY-MM-DD` formatters keyed by IANA timezone. */
export const LOCAL_DAY_FORMATS = new Map<string, Intl.DateTimeFormat>();

/** Cached `0..23` hour formatters keyed by IANA timezone. */
export const LOCAL_HOUR_FORMATS = new Map<string, Intl.DateTimeFormat>();

/** Valid value patterns for derived time keys, keyed by period name. */
export const TIME_KEY_VALUE_PATTERNS: Readonly<Record<string, RegExp>> = {
  century: /^\d{2}00$/u,
  day: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/u,
  decade: /^\d{3}0$/u,
  hour: /^([01]\d|2[0-3])$/u,
  month: /^\d{4}-(0[1-9]|1[0-2])$/u,
  week: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/u,
  weekday: /^[0-6]$/u,
  year: /^\d{4}$/u,
};

/**
 * The field naming the attributes as a whole.
 */
export const ALL_ATTRIBUTES_FIELD = "attributes";

/** The grouping of a link naming none, always the same list. */
export const NO_FACETS: FacetsGrouping = { facets: [] };
