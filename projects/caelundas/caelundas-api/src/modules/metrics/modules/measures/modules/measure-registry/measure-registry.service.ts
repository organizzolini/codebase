import { Injectable } from "@nestjs/common";

import { MILLISECONDS_PER_MINUTE } from "../../../../../events/events.constants";
import { PROGRESSIVE_TAG_PATH } from "../../../../../tags/tags.constants";

import {
  EMPTY_VALUES,
  OPERATORS,
  PERIOD_AGGREGATES,
} from "./measure-registry.constants";

import type { EventRecord } from "../../../../../events/events.types";
import type {
  AggregateKind,
  CatalogMeasure,
  EventReader,
  ExpressionNode,
  MetricCatalog,
} from "../../measures.types";
import type {
  AggregateContext,
  Aggregator,
  EmptyValue,
  MeasuredSpan,
} from "./measure-registry.types";

/**
 * Aggregates each measure over a group's events and evaluates a metric's expression.
 */
@Injectable()
export class MeasureRegistryService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The events' time within the span, each as a start and an end, in epoch milliseconds.
   */
  private clip(
    events: readonly EventRecord[],
    span: MeasuredSpan,
  ): [number, number][] {
    return events.map((event) => [
      Math.max(event.start.getTime(), span.start),
      Math.min(event.end.getTime(), span.end),
    ]);
  }

  /**
   * The extreme value read from `events`, chosen by `pick`; none for no events.
   */
  private extreme(
    events: readonly EventRecord[],
    read: EventReader | null,
    pick: (left: number, right: number) => number,
  ): null | number {
    if (events.length === 0) {
      return null;
    }

    const reader = this.readerOf(read);
    let best: null | number = null;

    for (const event of events) {
      const value = Number(reader(event));
      best = best === null ? value : pick(best, value);
    }

    return best;
  }

  /**
   * Whether the event carries the Progressive tag, or a tag beneath it.
   */
  private isProgressive(event: EventRecord): boolean {
    return event.tags.some(
      ({ path }) =>
        path === PROGRESSIVE_TAG_PATH ||
        path.startsWith(`${PROGRESSIVE_TAG_PATH} / `),
    );
  }

  /**
   * Each kind's aggregate over a group's events.
   */
  private listAggregators(): Readonly<Record<AggregateKind, Aggregator>> {
    return {
      "clipped-sum": (events, _measure, context) =>
        this.sum(
          this.clip(events, context.span).map(
            ([start, end]) =>
              Math.max(0, end - start) / MILLISECONDS_PER_MINUTE,
          ),
        ),
      "clipped-union": (events, _measure, context) =>
        this.unionMinutes(this.clip(events, context.span)),
      "count-distinct": (events, measure) =>
        new Set(events.map((event) => this.readerOf(measure.read)(event))).size,
      "distinct-names": (events) =>
        new Set(events.map((event) => event.name)).size,
      "distinct-tags": (events, _measure, context) => {
        const ids = new Set<string>();

        for (const event of events) {
          for (const id of event.directTagIds) {
            if (
              context.tagRoot === null ||
              context.index.ancestors.get(id)?.has(context.tagRoot) === true
            ) {
              ids.add(id);
            }
          }
        }

        return ids.size;
      },
      maximum: (events, measure) =>
        this.extreme(events, measure.read, (left, right) =>
          Math.max(left, right),
        ),
      minimum: (events, measure) =>
        this.extreme(events, measure.read, (left, right) =>
          Math.min(left, right),
        ),
      period: (_events, _measure, context) =>
        (context.span.end - context.span.start) / MILLISECONDS_PER_MINUTE,
      "progressive-max": (events) => this.listDurations(events).at(-1) ?? null,
      "progressive-min": (events) => this.listDurations(events)[0] ?? null,
      "progressive-percentile": (events, measure) => {
        const durations = this.listDurations(events);

        if (durations.length === 0) {
          return null;
        }

        const place = (measure.argument ?? 0.5) * (durations.length - 1);
        const low = Math.floor(place);
        const high = Math.ceil(place);

        return (
          Number(durations[low]) +
          (Number(durations[high]) - Number(durations[low])) * (place - low)
        );
      },
      sum: (events, measure) =>
        this.sum(
          events.map((event) => Number(this.readerOf(measure.read)(event))),
        ),
      union: (events) =>
        this.unionMinutes(
          events.map((event) => [event.start.getTime(), event.end.getTime()]),
        ),
    };
  }

  /**
   * The durations of the events that last, ascending, in minutes.
   */
  private listDurations(events: readonly EventRecord[]): number[] {
    return events
      .filter((event) => event.start.getTime() < event.end.getTime())
      .map((event) => event.durationMinutes)
      .toSorted((left, right) => left - right);
  }

  /**
   * The reader of a measure that reads each event's value, else a throw.
   */
  private readerOf(read: EventReader | null): EventReader {
    if (read === null) {
      throw new Error("The measure reads no value of an event");
    }

    return read;
  }

  /**
   * The sum of numbers; 0 for none.
   */
  private sum(values: readonly number[]): number {
    return values.reduce((total, value) => total + value, 0);
  }

  /**
   * The minutes the spans cover, the overlaps counted once.
   */
  private unionMinutes(spans: readonly (readonly [number, number])[]): number {
    let covered = 0;
    let reach = Number.NEGATIVE_INFINITY;

    for (const [start, end] of spans.toSorted(
      (left, right) => left[0] - right[0],
    )) {
      if (end > start) {
        covered += end - Math.max(start, reach);
        reach = Math.max(reach, end);
      }
    }

    return covered / MILLISECONDS_PER_MINUTE;
  }

  // 🌎 Public Methods

  /**
   * A measure over a group's events.
   */
  public aggregate(
    measure: CatalogMeasure,
    events: readonly EventRecord[],
    context: AggregateContext,
  ): null | number {
    const rows = measure.progressiveOnly
      ? events.filter((event) => this.isProgressive(event))
      : events;

    const kind =
      (context.isPeriod ? PERIOD_AGGREGATES[measure.slug] : undefined) ??
      measure.aggregate;

    return this.listAggregators()[kind](rows, measure, context);
  }

  /**
   * Whether a group's value is the sum of its subgroups': the expression is one
   * measure that sums, or a metric that is.
   */
  public deriveAdditive(
    expression: ExpressionNode,
    catalog: MetricCatalog,
  ): boolean {
    let node = expression;

    while (node.kind === "metric") {
      const next = catalog.metrics.get(node.slug);

      if (next === undefined) {
        return false;
      }

      node = next.expression;
    }

    return (
      node.kind === "measure" &&
      catalog.measures.get(node.slug)?.aggregate === "sum"
    );
  }

  /**
   * What the expression reads over no events, as its operators work it out.
   */
  public deriveEmptyValue(
    node: ExpressionNode,
    catalog: MetricCatalog,
  ): EmptyValue {
    return this.evaluate(
      node,
      catalog,
      (measure) => EMPTY_VALUES[measure.aggregate],
    );
  }

  /**
   * The value of an expression, each measure read as `read` says; a zero divisor reads none.
   */
  public evaluate(
    node: ExpressionNode,
    catalog: MetricCatalog,
    read: (measure: CatalogMeasure) => EmptyValue,
  ): EmptyValue {
    if (node.kind === "measure") {
      const measure = catalog.measures.get(node.slug);

      return measure === undefined ? null : read(measure);
    }

    if (node.kind === "metric") {
      const metric = catalog.metrics.get(node.slug);

      return metric === undefined
        ? null
        : this.evaluate(metric.expression, catalog, read);
    }

    const [left = null, right = null] = node.operands.map((operand) =>
      this.evaluate(operand, catalog, read),
    );

    return OPERATORS[node.operator](left, right);
  }
}
