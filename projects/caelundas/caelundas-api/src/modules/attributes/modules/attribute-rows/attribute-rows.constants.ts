import { ConditionOperator, QueryStrip } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";

import { toTimeRow } from "./attribute-rows.utilities";

import type { EventTimeRow } from "./attribute-rows.types";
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

/** The attribute whose units are both its values and its grouping steps. */
export const DURATION_KEY = "duration";

/** What a query does with each event's duration, whatever its units are stored as. */
export const DURATION_FLAGS = {
  isSelectable: true,
  isSortable: true,
} as const;

/** The attributes each event holds at most one value of. */
export const SINGLE_VALUED_KEYS: ReadonlySet<string> = new Set([
  DURATION_KEY,
  "event-subtype",
  "event-type",
  "temporality",
]);

/** The operators a filter on a filterable attribute may use. */
export const CATEGORY_OPERATORS: readonly ConditionOperator[] = [
  ConditionOperator.IS,
  ConditionOperator.ANY,
];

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
