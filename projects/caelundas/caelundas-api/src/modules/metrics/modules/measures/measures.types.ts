import type { EventRecord } from "../../../events/events.types";
import type { TagIndex } from "../../../tags/tags.types";
import type {
  AGGREGATE_KINDS,
  EXPRESSION_OPERATORS,
} from "./measures.constants";
import type { MetricUnit } from "./modules/catalog-builder/metric-unit.entities";
import type { Measure, Metric, MetricExpression } from "@codebase/caelundas-db";

// 🏷️ Types

/** What a measure reads of the events it measures. */
export interface AggregateContext {
  index: TagIndex;
  /** Whether the group lies inside a During period. */
  isPeriod: boolean;
  /** The span the clipped measures cut events to, in epoch milliseconds. */
  span: MeasuredSpan;
  /** Limits the tags counted to those beneath this tag. */
  tagRoot: null | string;
}

/** How a measure's rows combine. */
export type AggregateKind = (typeof AGGREGATE_KINDS)[number];

/** One kind's aggregate over a group's events. */
export type Aggregator = (
  events: readonly EventRecord[],
  measure: Readonly<{ argument: null | number; read: EventReader | null }>,
  context: AggregateContext,
) => null | number;

/** A thing measured about a group of events. */
export interface CatalogMeasure {
  aggregate: AggregateKind;
  argument: null | number;
  icon: string;
  id: string;
  name: string;
  note: string;
  /** Narrows it to the events that last. */
  progressiveOnly: boolean;
  /** What it reads of an event; none for the kinds that read the event whole. */
  read: EventReader | null;
  slug: string;
  /** The SQL that stores it in the facts; none when it is not stored. */
  stored: null | StoredMeasure;
  unit: MetricUnit;
}

/** A metric: what the interface shows, and the expression that computes it. */
export interface CatalogMetric {
  /** Derived: its expression is one summed measure. */
  additive: boolean;
  expression: ExpressionNode;
  icon: string;
  id: string;
  name: string;
  note: string;
  slug: string;
  unit: MetricUnit;
  /** Derived: its expression reads 0 over no events. */
  zeroIfEmpty: boolean;
}

/** What a metric reads over no events: a number, or none. */
export type EmptyValue = null | number;

/** Reads the one value of an event a measure aggregates. */
/** Reads one event's value; null leaves the event out of an extreme, since an open edge has no instant to read. */
export type EventReader = (event: EventRecord) => null | number | string;

/** What a node is built against: children and slugs. */
export interface ExpressionContext {
  children: ReadonlyMap<string, readonly MetricExpression[]>;
  measures: ReadonlyMap<string, string>;
  metrics: ReadonlyMap<string, string>;
}

/** One node of an expression tree, its references resolved by slug. */
export type ExpressionNode =
  | { kind: "measure"; slug: string }
  | { kind: "metric"; slug: string }
  | {
      kind: "operator";
      operands: readonly ExpressionNode[];
      operator: ExpressionOperator;
    };

/** An operator an expression node may name. */
export type ExpressionOperator = keyof typeof EXPRESSION_OPERATORS;

/** A half-open span of time, in epoch milliseconds. */
export interface MeasuredSpan {
  end: number;
  start: number;
}

/** How a measure is computed from events, keyed by its slug. */
export interface MeasureSpec {
  aggregate: AggregateKind;
  /** The percentile of a progressive-percentile, 0 to 1. */
  argument?: number | undefined;
  /** Narrows it to the events that last. */
  progressiveOnly?: boolean | undefined;
  /** What it reads of an event; none for the kinds that read the event whole. */
  read?: EventReader | undefined;
  /** What it is measured in, checked against its row. */
  unit: MetricUnit;
}

/** The measures and the metrics, each by its slug. */
export interface MetricCatalog {
  measures: ReadonlyMap<string, CatalogMeasure>;
  metrics: ReadonlyMap<string, CatalogMetric>;
}

/** The rows a catalog is built from. */
export interface MetricCatalogRows {
  expressions: MetricExpression[];
  measures: Measure[];
  metrics: Metric[];
}

/** How a stored measure is computed in SQL, from its catalog row. */
export interface StoredMeasure {
  /** Combines the values of events, and of days. */
  aggregate: "max" | "min" | "sum";
  /** SQL over `calendar_events` as `e`: the value an event adds. */
  expression: string;
  /** SQL over `e` an event must meet; none counts all. */
  predicate: null | string;
}
