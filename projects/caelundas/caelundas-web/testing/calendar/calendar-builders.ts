import { toValuedAttributes } from "../../src/components/calendar-frame/events-api.utilities";

import type {
  AttributeValue,
  ValuedAttribute,
} from "../../src/components/calendar-frame/events-api.types";
import type {
  HourColumn,
  HourDay,
} from "../../src/components/layouts/components/layout-calendar/components/calendar-hour-grid/calendar-hour-grid.types";
import type { EventGroupNode } from "../../src/components/query-bar/hooks/use-group-query/event-groups.types";
import type { AttributeFieldsFragment } from "../../src/graphql/generated/operations";

/**
 * An attribute as the API answers it, from the fields a test cares about.
 */
export function valuedAttribute(
  fields: Partial<ValuedAttribute> & Pick<ValuedAttribute, "id" | "name">,
): ValuedAttribute {
  return {
    icon: null,
    isDefaultGroup: true,
    isDerived: false,
    isFilterable: true,
    isGroupable: true,
    isSelectable: true,
    isSortable: true,
    note: null,
    section: null,
    values: [],
    ...fields,
  };
}

/** The root every mocked attribute sits under. */
export const ROOT_SLUG = "root-event";

/** A mocked root's row. */
export const ROOT_ROW: AttributeFieldsFragment = toTimeRow(ROOT_SLUG, "Event");

/** The periods a date steps by, in the API's order. */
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

/** The comparisons a number takes. */
const NUMBER_OPERATORS = [
  "IS",
  "BETWEEN",
  "AT_LEAST",
  "AT_MOST",
  "GREATER_THAN",
  "LESS_THAN",
] as const;

/** Rows of each event's own fields, then its filter-only rows. */
export const DERIVED_ATTRIBUTE_ROWS: AttributeFieldsFragment[] = [
  toTimeRow("start", "Start", ""),
  toTimeRow("end", "End", "end-"),
  {
    ...toTimeRow("duration", "Duration"),
    isFilterable: true,
    operators: ["ALL_OF", "ANY", ...NUMBER_OPERATORS],
    parents: [{ order: 3, slug: ROOT_SLUG }],
    valueType: "DURATION",
  },
  // The duration's units, which Filter ticks beside its minutes.
  ...[
    ["duration-hour", "Hours"],
    ["duration-day", "Days"],
  ].map(([slug = "", name = ""], at) => ({
    ...toFilterRow(slug, name, null, []),
    count: at + 3,
    parents: [{ order: at + 1, slug: "duration" }],
  })),
  toFilterRow("hour", "Hour", "NUMBER", [...NUMBER_OPERATORS]),
  toFilterRow("weekday", "Weekday", "CATEGORY", ["IS", "ANY"]),
  toFilterRow("text", "Text", "TEXT", ["CONTAINS"]),
  ...[
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ].map((name, day) => ({
    ...toFilterRow(`weekday-${String(day)}`, name, null, []),
    parents: [{ order: day + 1, slug: "weekday" }],
  })),
];

/**
 * The date groups the site reads from start's and end's steps.
 */
export const DERIVED_ATTRIBUTES: readonly ValuedAttribute[] =
  toValuedAttributes([ROOT_ROW, ...DERIVED_ATTRIBUTE_ROWS]);

/** The row of a root, an attribute under one, or a value under an attribute. */
export function attributeRow(
  fields: Partial<AttributeFieldsFragment> &
    Pick<AttributeFieldsFragment, "name" | "slug">,
): AttributeFieldsFragment {
  return {
    ...ROOT_ROW,
    icon: null,
    isFilterable: true,
    isGroupable: true,
    isSelectable: true,
    isSortable: true,
    operators: ["IS", "ALL_OF", "ANY"],
    parents: [{ order: 1, slug: ROOT_SLUG }],
    valueType: "CATEGORY",
    ...fields,
  };
}

/**
 * An attribute value as the API answers it, from the fields a test cares about.
 */
export function attributeValue(
  fields: Partial<AttributeValue> &
    Pick<AttributeValue, "count" | "id" | "name">,
): AttributeValue {
  return {
    icon: null,
    isDefaultGroup: false,
    isFilterable: true,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    note: null,
    section: null,
    ...fields,
  };
}

/**
 * A group of the tree, from the fields a test cares about: no children, one facet.
 */
export function groupNode(
  fields: Partial<EventGroupNode> & Pick<EventGroupNode, "id" | "label">,
): EventGroupNode {
  return {
    children: [],
    count: fields.events?.length ?? 0,
    events: [],
    key: fields.id,
    level: 0,
    ...fields,
  };
}

/** A row only a filter takes. */
function toFilterRow(
  slug: string,
  name: string,
  valueType: AttributeFieldsFragment["valueType"],
  operators: AttributeFieldsFragment["operators"],
): AttributeFieldsFragment {
  return {
    ...toTimeRow(slug, name),
    groupingSteps: [],
    isFilterable: true,
    isGroupable: false,
    isSelectable: false,
    isSortable: false,
    operators,
    parents: [{ order: 40, slug: ROOT_SLUG }],
    valueType,
  };
}

/** A root's row, or with a step `prefix`, start's or end's under the root. */
function toTimeRow(
  slug: string,
  name: string,
  prefix?: string,
): AttributeFieldsFragment {
  const isRoot = slug === ROOT_SLUG;

  return {
    count: null,
    defaultFilter: null,
    groupingSteps:
      prefix === undefined
        ? []
        : PERIODS.map(([period, stepName]) => ({
            name: stepName,
            slug: `${prefix}${period}`,
          })),
    icon: null,
    isDisabled: false,
    isFilterable: false,
    isFilteringRequired: false,
    isGroupable: !isRoot,
    isGroupingDefault: false,
    isMultivalued: false,
    isSelectable: !isRoot,
    isSelectingDefault: false,
    isSortable: !isRoot,
    name,
    note: "",
    operators: [],
    parents: isRoot
      ? []
      : [{ order: prefix === "end-" ? 2 : 1, slug: ROOT_SLUG }],
    section: null,
    slug,
    valueType: prefix === undefined ? null : "DATE",
  };
}

/** Sample roots, attributes, a value and the event's fields. */
export const SAMPLE_ROWS: readonly AttributeFieldsFragment[] = [
  ROOT_ROW,
  { ...ROOT_ROW, name: "Body", slug: "root-body" },
  attributeRow({
    name: "Body",
    parents: [{ order: 1, slug: "root-body" }],
    slug: "body",
  }),
  attributeRow({
    name: "Class",
    parents: [{ order: 2, slug: "root-body" }],
    slug: "body-class",
  }),
  ...DERIVED_ATTRIBUTE_ROWS,
  attributeRow({
    isGroupable: false,
    isSelectable: false,
    isSortable: false,
    name: "Sun",
    operators: [],
    parents: [{ order: 1, slug: "body" }],
    slug: "body-sun",
    valueType: null,
  }),
];

/**
 * A column of a day, whole and empty unless told.
 */
export function createHourColumn(
  day: string,
  change: Partial<HourColumn> = {},
): HourColumn {
  return {
    day,
    events: [],
    groups: [],
    id: `${day}${change.groups?.at(-1)?.id ?? ""}`,
    isLast: true,
    lanes: 1,
    segments: [],
    ...change,
  };
}

/**
 * A day of the hour grid, whole and with nothing running through it unless told.
 */
export function createHourDay(
  day: string,
  change: Partial<HourDay> = {},
): HourDay {
  return {
    columns: [createHourColumn(day)],
    date: new Date(`${day}T00:00:00.000Z`),
    day,
    groups: [],
    place: `all-day/${day}`,
    ...change,
  };
}
