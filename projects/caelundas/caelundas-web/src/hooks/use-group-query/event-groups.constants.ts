import type {
  DerivedEdge,
  DerivedGroupDefinition,
  DerivedPeriodId,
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
 * The tag root the Start and End rows sit beneath.
 */
export const TEMPORALITY_ROOT = "Temporality";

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
 * The event times read; the start's ids stay bare, for older links.
 */
export const DERIVED_EDGES: Readonly<
  Record<
    DerivedEdge,
    {
      icon: string;
      label: string;
      prefix: string;
      value: string;
      verb: string;
    }
  >
> = {
  end: {
    icon: "circle-stop",
    label: "End",
    prefix: "end-",
    value: "edge:end",
    verb: "ends",
  },
  start: {
    icon: "circle-play",
    label: "Start",
    prefix: "",
    value: "edge:start",
    verb: "starts",
  },
};

/**
 * Every derived field: each period of the start, then of the end.
 */
export const DERIVED_GROUPS: readonly DerivedGroupDefinition[] = (
  ["start", "end"] as const
).flatMap((edge) =>
  DERIVED_PERIOD_ORDER.map((period) => ({
    description: DERIVED_PERIOD_DESCRIPTIONS[period].replace(
      "{verb}",
      DERIVED_EDGES[edge].verb,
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
 * The default grouping's name.
 */
export const DEFAULT_GROUP_LABEL = "Tags";

/**
 * The field of a level over every tag root.
 */
export const ALL_TAGS_FIELD = "tag:*";
