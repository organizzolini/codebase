import { createElement } from "react";

import { TagIcon } from "../../../../../calendar-page/components/index-calendar/components/tag-icon/tag-icon";

import {
  DATE_RANGE_EDITOR,
  DERIVED_FIELD_IDS,
  DERIVED_OPERATORS,
  NUMBER_OPERATORS,
  TAG_OPERATORS,
  WEEKDAYS,
} from "./event-filters.constants";

import type {
  EventFilterField,
  EventFilterOperator,
} from "./event-filters.types";

// 🔐 Private Constants

const SET_OPERATORS: EventFilterOperator[] = [
  {
    arity: "many",
    inverse: DERIVED_OPERATORS.isNoneOf,
    label: "is any of",
    value: DERIVED_OPERATORS.isAnyOf,
  },
  {
    arity: "many",
    inverse: DERIVED_OPERATORS.isAnyOf,
    label: "is none of",
    value: DERIVED_OPERATORS.isNoneOf,
  },
];

const RANGE_OPERATORS: EventFilterOperator[] = [
  {
    arity: "range",
    inverse: DERIVED_OPERATORS.notBetween,
    label: "is between",
    value: DERIVED_OPERATORS.between,
  },
  {
    arity: "range",
    inverse: DERIVED_OPERATORS.between,
    label: "is not between",
    value: DERIVED_OPERATORS.notBetween,
  },
];

// 🔑 Public Constants

export const NUMERIC_TAG_NAME = /\d$/u;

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

/**
 * Operators every tag field offers, in builder order.
 */
export const TAG_FIELD_OPERATORS: EventFilterOperator[] = [
  {
    arity: "many",
    inverse: TAG_OPERATORS.isNoneOf,
    label: "is any of",
    value: TAG_OPERATORS.isAnyOf,
  },
  { arity: "many", label: "has all of", value: TAG_OPERATORS.hasAllOf },
  { arity: "many", label: "has any of", value: TAG_OPERATORS.hasAnyOf },
  {
    arity: "many",
    inverse: TAG_OPERATORS.isAnyOf,
    label: "is none of",
    value: TAG_OPERATORS.isNoneOf,
  },
];

/**
 * The operators a numeric field offers: equality, the orderings, and a range.
 */
export const NUMBER_FIELD_OPERATORS: EventFilterOperator[] = [
  {
    inverse: NUMBER_OPERATORS.neq,
    label: "equals",
    value: NUMBER_OPERATORS.eq,
  },
  {
    inverse: NUMBER_OPERATORS.eq,
    label: "does not equal",
    value: NUMBER_OPERATORS.neq,
  },
  {
    inverse: NUMBER_OPERATORS.lte,
    label: "is greater than",
    value: NUMBER_OPERATORS.gt,
  },
  {
    inverse: NUMBER_OPERATORS.lt,
    label: "is at least",
    value: NUMBER_OPERATORS.gte,
  },
  {
    inverse: NUMBER_OPERATORS.gte,
    label: "is less than",
    value: NUMBER_OPERATORS.lt,
  },
  {
    inverse: NUMBER_OPERATORS.gt,
    label: "is at most",
    value: NUMBER_OPERATORS.lte,
  },
  {
    arity: "range",
    inverse: NUMBER_OPERATORS.notBetween,
    label: "is between",
    value: NUMBER_OPERATORS.between,
  },
  {
    arity: "range",
    inverse: NUMBER_OPERATORS.between,
    label: "is not between",
    value: NUMBER_OPERATORS.notBetween,
  },
];

/**
 * Fields read from event columns, with observer-local times.
 */
export const DERIVED_FIELDS: readonly EventFilterField[] = [
  {
    defaultOperator: DERIVED_OPERATORS.between,
    description: "The days an event overlaps",
    editor: DATE_RANGE_EDITOR,
    icon: createElement(TagIcon, { name: "calendar" }),
    id: DERIVED_FIELD_IDS.date,
    label: "Date",
    operators: RANGE_OPERATORS,
  },
  {
    defaultOperator: DERIVED_OPERATORS.isAnyOf,
    description: "The day of the week an event starts, in its own time zone",
    icon: createElement(TagIcon, { name: "calendar-check" }),
    id: DERIVED_FIELD_IDS.weekday,
    label: "Weekday",
    operators: SET_OPERATORS,
    options: WEEKDAYS.map(([label, description], index) => ({
      description,
      label,
      value: String(index),
    })),
    type: "multiselect",
  },
  {
    defaultOperator: NUMBER_OPERATORS.eq,
    description: "The hour an event starts, from 0 to 23",
    icon: createElement(TagIcon, { name: "clock" }),
    id: DERIVED_FIELD_IDS.hour,
    label: "Hour",
    maximum: 23,
    minimum: 0,
    operators: NUMBER_FIELD_OPERATORS,
    type: "number",
  },
  {
    defaultOperator: NUMBER_OPERATORS.gte,
    description: "The whole minutes from start to end, 0 for an instant",
    icon: createElement(TagIcon, { name: "hourglass" }),
    id: DERIVED_FIELD_IDS.durationMinutes,
    label: "Duration (minutes)",
    minimum: 0,
    operators: NUMBER_FIELD_OPERATORS,
    type: "number",
  },
  {
    defaultOperator: DERIVED_OPERATORS.contains,
    description: "The summary and description",
    icon: createElement(TagIcon, { name: "text-search" }),
    id: DERIVED_FIELD_IDS.text,
    label: "Text",
    operators: [
      {
        inverse: DERIVED_OPERATORS.notContains,
        label: "contains",
        value: DERIVED_OPERATORS.contains,
      },
      {
        inverse: DERIVED_OPERATORS.contains,
        label: "does not contain",
        value: DERIVED_OPERATORS.notContains,
      },
    ],
    placeholder: "Search events...",
    type: "text",
  },
];

export const DERIVED_LABELS = new Set(
  DERIVED_FIELDS.map((field) => field.label.toLowerCase()),
);
