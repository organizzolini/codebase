import { ConditionOperator, QueryStrip } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";

import { WEEKDAY_NAMES } from "../../attributes.constants";

import { toTimeRow } from "./attribute-rows.utilities";

import type { DerivedRow, EventTimeRow } from "./attribute-rows.types";
import type { GraphQLData } from "@codebase/interface";
import type { Attribute } from "@codebase/interface/attributes";

// 🔐 Private Constants

/** The sizes a date groups by, in menu order, each by the id of its level. */
const PERIODS = [
  ["century", "Century"],
  ["decade", "Decade"],
  ["year", "Year"],
  ["month", "Month"],
  ["week", "Week"],
  ["day", "Day"],
  ["weekday", "Weekday"],
  ["hour", "Hour"],
] as const;

// 🔑 Public Constants

/** The attribute the start and end of each event are listed after. */
export const EVENT_TIMES_AFTER_KEY = "temporality";

/** The start and end of each event, which the calendar shows unpicked. */
export const EVENT_TIME_ROWS: readonly EventTimeRow[] = [
  toTimeRow(PERIODS, {
    icon: "circle-play",
    name: "Start",
    note: "When an event starts.",
    prefix: "",
    slug: "start",
  }),
  toTimeRow(PERIODS, {
    icon: "circle-stop",
    name: "End",
    note: "When an event ends.",
    prefix: "end-",
    slug: "end",
  }),
];

/** The attribute holding each event's unit of length. */
export const DURATION_KEY = "duration";

/** The attributes each event holds at most one value of. */
export const SINGLE_VALUED_KEYS: ReadonlySet<string> = new Set([
  DURATION_KEY,
  "event-subtype",
  "event-type",
  "temporality",
]);

/** The operators a filter on an attribute's values may use. */
export const CATEGORY_OPERATORS: readonly ConditionOperator[] = [
  ConditionOperator.IS,
  ConditionOperator.ALL_OF,
  ConditionOperator.ANY,
];

/** The operators comparing with numbers, beside `IS`. */
export const COMPARISON_OPERATORS: readonly ConditionOperator[] = [
  ConditionOperator.BETWEEN,
  ConditionOperator.AT_LEAST,
  ConditionOperator.AT_MOST,
  ConditionOperator.GREATER_THAN,
  ConditionOperator.LESS_THAN,
];

/** What a query does with each event's duration, whatever its units are stored as. */
export const DURATION_FLAGS = {
  isSelectable: true,
  isSortable: true,
} as const;

/** What `duration` says of itself: it compares minutes, and holds units. */
export const DURATION_FACTS = {
  isNumeric: true,
  note: "How long an event lasts. A filter compares whole minutes, 0 for an instant; a group is the largest unit it reaches.",
  valueType: AttributeValueType.DURATION,
} as const;

/** The values of `weekday`, each the time key of its day. */
export const WEEKDAY_VALUES: readonly DerivedRow[] = WEEKDAY_NAMES.map(
  (name, day) => ({
    icon: null,
    name,
    note: "",
    operators: [],
    slug: `weekday-${String(day)}`,
    valueType: null,
  }),
);

/** The filters read off an event's columns, which no stored attribute holds. */
export const DERIVED_ROWS: readonly DerivedRow[] = [
  {
    icon: "clock",
    name: "Hour",
    note: "The hour an event starts, from 0 to 23; a range includes both ends.",
    operators: [ConditionOperator.IS, ...COMPARISON_OPERATORS],
    slug: "hour",
    valueType: AttributeValueType.NUMBER,
  },
  {
    icon: "calendar-check",
    name: "Weekday",
    note: "The day of the week an event starts, in its own time zone.",
    operators: [ConditionOperator.IS, ConditionOperator.ANY],
    slug: "weekday",
    valueType: AttributeValueType.CATEGORY,
  },
  {
    icon: "text-search",
    name: "Text",
    note: "The summary and description.",
    operators: [ConditionOperator.CONTAINS],
    slug: "text",
    valueType: AttributeValueType.TEXT,
  },
];

/** The root the derived filters are listed under, after its attributes. */
export const DERIVED_ROOT_KEY = "root-event";

/** Each strip, with the flag that offers a row to it. */
export const STRIP_FLAGS = [
  [QueryStrip.FILTER, "isFilterable"],
  [QueryStrip.GROUP, "isGroupable"],
  [QueryStrip.SELECT, "isSelectable"],
  [QueryStrip.SORT, "isSortable"],
] as const;

/** What every row holds unless its level says otherwise. */
export const ROW_DEFAULTS = {
  count: null,
  groupingSteps: [],
  implies: [],
  isDisabled: false,
  isFilteringRequired: false,
  isGroupingRequired: false,
  isMultivalued: false,
  isNumeric: false,
  isSelectingDefault: false,
  isSortingDefault: false,
  parent: null,
  parents: [],
  section: null,
} satisfies Partial<GraphQLData<Attribute>>;

/** The value types whose rows offer a set of options. */
export const DISCRETE_VALUE_TYPE = AttributeValueType.CATEGORY;
