import type { LayoutName } from "../../../../../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type {
  CoveredPeriod,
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
 * Each derived field's definition, by id.
 */
export const DERIVED_GROUPS_BY_ID: ReadonlyMap<string, DerivedGroupDefinition> =
  new Map(DERIVED_GROUPS.map((group) => [group.id, group]));

/**
 * Layouts that already divide events by date.
 */
export const DATED_LAYOUTS: ReadonlySet<LayoutName> = new Set([
  "day",
  "month",
  "week",
]);

/**
 * The periods inside a day, which the timeline offers.
 */
export const TIMELINE_PERIODS: ReadonlySet<DerivedPeriodId> = new Set([
  "hour",
  "weekday",
]);

/**
 * The periods that repeat inside every larger period, so the period before has the same groups.
 */
export const COMPARABLE_PERIODS: ReadonlySet<DerivedPeriodId> = new Set([
  "hour",
  "weekday",
]);
