import { MetricUnit } from "./modules/catalog-builder/metric-unit.entities";

import type {
  AggregateKind,
  EmptyValue,
  ExpressionOperator,
  MeasureSpec,
} from "./measures.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** How a measure's rows combine. */
export const AGGREGATE_KINDS = [
  "clipped-sum",
  "clipped-union",
  "count-distinct",
  "distinct-names",
  "distinct-tags",
  "maximum",
  "minimum",
  "period",
  "progressive-count",
  "progressive-max",
  "progressive-min",
  "progressive-percentile",
  "sum",
  "union",
] as const;

/** The operators of an expression node, by how many operands each takes. */
export const EXPRESSION_OPERATORS = {
  add: 2,
  coalesce: 2,
  divide: 2,
  greatest: 2,
  least: 2,
  multiply: 2,
  percent: 2,
  subtract: 2,
} as const;

/** Old metric slugs and what they resolve to now. */
export const METRIC_ALIASES: Readonly<Record<string, string>> = {
  instants: "perfective-events",
  "progressive-duration": "duration",
  spans: "progressive-events",
  "total-duration": "duration",
};

/** The picker's order by metric slug; others follow by slug. */
export const METRIC_ORDER: readonly string[] = [
  "events",
  "unique-names",
  "unique-tags",
  "days-with-events",
  "perfective-events",
  "progressive-events",
  "duration",
  "covered-duration",
  "average-duration",
  "median-duration",
  "longest-duration",
  "shortest-duration",
  "covered-percent",
  "total-time-percent",
  "progressive-covered-percent",
  "progressive-total-percent",
  "first-start",
  "last-start",
];

// A count, a sum or a union reads 0 over no events; a least, a greatest or a
// progressive extreme reads none; the period is never empty, so it reads a positive 1.
/** What each kind of aggregate reads over no events. */
export const EMPTY_VALUES: Readonly<Record<AggregateKind, EmptyValue>> = {
  "clipped-sum": 0,
  "clipped-union": 0,
  "count-distinct": 0,
  "distinct-names": 0,
  "distinct-tags": 0,
  maximum: null,
  minimum: null,
  period: 1,
  "progressive-count": 0,
  "progressive-max": null,
  "progressive-min": null,
  "progressive-percentile": null,
  sum: 0,
  union: 0,
};

/** The aggregate a measure uses inside a During period, by slug. */
export const PERIOD_AGGREGATES: Readonly<Record<string, AggregateKind>> = {
  "covered-duration": "clipped-union",
  duration: "clipped-sum",
  // Counts an open span, whose clipped part the duration counts.
  "progressive-events": "progressive-count",
};

/** What an operator makes of its operands; a none operand or a zero divisor makes none. */
export const OPERATORS: Readonly<
  Record<
    ExpressionOperator,
    (left: EmptyValue, right: EmptyValue) => EmptyValue
  >
> = {
  add: (left, right) => (left === null || right === null ? null : left + right),
  coalesce: (left, right) => left ?? right,
  divide: (left, right) =>
    left === null || right === null || right === 0 ? null : left / right,
  greatest: (left, right) =>
    left === null || right === null ? (left ?? right) : Math.max(left, right),
  least: (left, right) =>
    left === null || right === null ? (left ?? right) : Math.min(left, right),
  multiply: (left, right) =>
    left === null || right === null ? null : left * right,
  percent: (left, right) =>
    left === null || right === null || right === 0
      ? null
      : (100 * left) / right,
  subtract: (left, right) =>
    left === null || right === null ? null : left - right,
};

/** Each of {@link OPERATORS} in SQL, over two expressions. */
export const OPERATOR_SQL: Readonly<
  Record<ExpressionOperator, (left: string, right: string) => string>
> = {
  add: (left, right) => `(${left} + ${right})`,
  coalesce: (left, right) => `coalesce(${left}, ${right})`,
  divide: (left, right) => `(${left} / nullif(${right}, 0))`,
  // Both engines skip a null here, as {@link OPERATORS} does.
  greatest: (left, right) => `greatest(${left}, ${right})`,
  least: (left, right) => `least(${left}, ${right})`,
  multiply: (left, right) => `(${left} * ${right})`,
  percent: (left, right) => `(100 * ${left} / nullif(${right}, 0))`,
  subtract: (left, right) => `(${left} - ${right})`,
};

/** How each of the 18 measures is computed from events, by slug. */
export const MEASURE_REGISTRY: Readonly<Record<string, MeasureSpec>> = {
  "clipped-duration": {
    aggregate: "clipped-sum",
    unit: MetricUnit.DURATION,
  },
  "covered-clipped-duration": {
    aggregate: "clipped-union",
    unit: MetricUnit.DURATION,
  },
  "covered-duration": { aggregate: "union", unit: MetricUnit.DURATION },
  "days-with-events": {
    aggregate: "count-distinct",
    read: "e.start_local_day",
    unit: MetricUnit.COUNT,
  },
  duration: {
    aggregate: "sum",
    read: "e.minutes",
    unit: MetricUnit.DURATION,
  },
  events: { aggregate: "sum", read: "1", unit: MetricUnit.COUNT },
  "first-start": {
    aggregate: "minimum",
    read: "e.f",
    unit: MetricUnit.INSTANT,
  },
  "last-start": {
    aggregate: "maximum",
    read: "e.f",
    unit: MetricUnit.INSTANT,
  },
  "longest-progressive-duration": {
    aggregate: "progressive-max",
    unit: MetricUnit.DURATION,
  },
  "median-progressive-duration": {
    aggregate: "progressive-percentile",
    argument: 0.5,
    unit: MetricUnit.DURATION,
  },
  "perfective-events": {
    aggregate: "sum",
    read: "cast(e.f = e.t as integer)",
    unit: MetricUnit.COUNT,
  },
  "period-length": { aggregate: "period", unit: MetricUnit.DURATION },
  "progressive-clipped-duration": {
    aggregate: "clipped-sum",
    progressiveOnly: true,
    unit: MetricUnit.DURATION,
  },
  "progressive-covered-clipped-duration": {
    aggregate: "clipped-union",
    progressiveOnly: true,
    unit: MetricUnit.DURATION,
  },
  "progressive-events": {
    aggregate: "sum",
    read: "cast(e.f < e.t as integer)",
    unit: MetricUnit.COUNT,
  },
  "shortest-progressive-duration": {
    aggregate: "progressive-min",
    unit: MetricUnit.DURATION,
  },
  "unique-names": { aggregate: "distinct-names", unit: MetricUnit.COUNT },
  "unique-tags": { aggregate: "distinct-tags", unit: MetricUnit.COUNT },
};

/** What a slug may be made of: lowercase words joined by hyphens. */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
