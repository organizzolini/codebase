import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";

import { Measure, Metric, MetricExpression } from "@codebase/caelundas-db";

import { MILLISECONDS_PER_MINUTE } from "../../../events/events.constants";
import {
  PATH_SEPARATOR,
  PROGRESSIVE_TAG_PATH,
} from "../../../tags/tags.constants";

import {
  EMPTY_VALUES,
  METRIC_ALIASES,
  METRIC_ORDER,
  OPERATORS,
  PERIOD_AGGREGATES,
} from "./measures.constants";
import { CatalogBuilderService } from "./modules/catalog-builder/catalog-builder.service";

import type { EventRecord } from "../../../events/events.types";
import type {
  AggregateContext,
  AggregateKind,
  Aggregator,
  CatalogMeasure,
  CatalogMetric,
  EmptyValue,
  EventReader,
  ExpressionNode,
  MeasuredSpan,
  MetricCatalog,
  MetricCatalogRows,
} from "./measures.types";
import type { MeasureEntity } from "./modules/catalog-builder/measure.entities";
import type { MetricCatalogEntity } from "./modules/catalog-builder/metric-catalog.entities";
import type { MetricEntity } from "./modules/catalog-builder/metric.entities";
import type { GraphQLData } from "@codebase/interface";
import type { Repository, TreeRepository } from "typeorm";

/**
 * Owns what can be counted and its unit: loads the catalog tables, aggregates
 * each measure over a group's events, and evaluates metric expressions.
 */
@Injectable()
export class MeasuresService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Measure)
    private readonly measureRepository: Repository<Measure>,
    @InjectRepository(Metric)
    private readonly metricRepository: Repository<Metric>,
    @InjectRepository(MetricExpression)
    private readonly metricExpressionRepository: TreeRepository<MetricExpression>,
    private readonly catalogBuilderService: CatalogBuilderService,
  ) {}

  // 🔐 Private Fields

  private loading: null | Promise<MetricCatalog> = null;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The events' time within the span, each as a start and an end, in epoch milliseconds. */
  private clip(
    events: readonly EventRecord[],
    span: MeasuredSpan,
  ): [number, number][] {
    return events.map((event) => [
      Math.max(event.start?.getTime() ?? Number.NEGATIVE_INFINITY, span.start),
      Math.min(event.end?.getTime() ?? Number.POSITIVE_INFINITY, span.end),
    ]);
  }

  /** Sets each metric's derived `additive` and `zeroIfEmpty` flags on a validated catalog. */
  private deriveMetrics(catalog: MetricCatalog): void {
    for (const metric of catalog.metrics.values()) {
      metric.additive = this.deriveAdditive(metric.expression, catalog);
      metric.zeroIfEmpty =
        this.deriveEmptyValue(metric.expression, catalog) === 0;
    }
  }

  /** The extreme value read from `events`, chosen by `pick`; none for no events. */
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
      const value = reader(event);

      if (value !== null) {
        const number = Number(value);
        best = best === null ? number : pick(best, number);
      }
    }

    return best;
  }

  /** Whether the event carries the Progressive tag, or a tag beneath it. */
  private isProgressive(event: EventRecord): boolean {
    return event.tags.some(
      ({ path }) =>
        path === PROGRESSIVE_TAG_PATH ||
        path.startsWith(`${PROGRESSIVE_TAG_PATH}${PATH_SEPARATOR}`),
    );
  }

  /** Each kind's aggregate over a group's events. */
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
        new Set(
          events
            .map((event) => this.readerOf(measure.read)(event))
            .filter((value) => value !== null),
        ).size,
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
      // An open span has no measured minutes outside a window, so the union leaves it out.
      union: (events) =>
        this.unionMinutes(
          events.flatMap(({ end, start }) =>
            start === null || end === null
              ? []
              : [[start.getTime(), end.getTime()]],
          ),
        ),
    };
  }

  /** The durations of the events that last and have both edges, ascending, in minutes. */
  private listDurations(events: readonly EventRecord[]): number[] {
    return events
      .flatMap(({ durationMinutes, end, start }) =>
        durationMinutes === null ||
        start === null ||
        end === null ||
        start >= end
          ? []
          : [durationMinutes],
      )
      .toSorted((left, right) => left - right);
  }

  /** Reads the measures, metrics and expression trees, and builds the catalog. */
  private async load(): Promise<MetricCatalog> {
    const [measures, metrics, trees] = await Promise.all([
      this.measureRepository.find({ order: { slug: "ASC" } }),
      this.metricRepository.find({ order: { slug: "ASC" } }),
      this.metricExpressionRepository.findTrees(),
    ]);

    return this.buildCatalog({
      expressions: this.catalogBuilderService.flattenExpressionTrees(trees),
      measures,
      metrics,
    });
  }

  /** The reader of a measure that reads each event's value, else a throw. */
  private readerOf(read: EventReader | null): EventReader {
    if (read === null) {
      throw new Error("The measure reads no value of an event");
    }

    return read;
  }

  /** The sum of numbers; 0 for none. */
  private sum(values: readonly number[]): number {
    return values.reduce((total, value) => total + value, 0);
  }

  /** A measure as the GraphQL query answers it. */
  private toMeasureEntity(measure: CatalogMeasure): GraphQLData<MeasureEntity> {
    return {
      icon: measure.icon,
      name: measure.name,
      note: measure.note,
      slug: measure.slug,
      unit: measure.unit,
    };
  }

  /** The minutes the spans cover, the overlaps counted once. */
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

  /** A measure over a group's events. */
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

  /** Builds the catalog from table rows and populates derived metric flags. */
  public buildCatalog(rows: MetricCatalogRows): MetricCatalog {
    const catalog = this.catalogBuilderService.buildCatalog(rows);

    this.deriveMetrics(catalog);

    return catalog;
  }

  /** The measures the metrics read, directly or through other metrics, by slug. */
  public collectMeasures(
    metrics: readonly CatalogMetric[],
    catalog: MetricCatalog,
  ): CatalogMeasure[] {
    const slugs = new Set<string>();
    const seen = new Set<string>();
    const pending: ExpressionNode[] = metrics.map(
      (metric) => metric.expression,
    );

    for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
      if (node.kind === "measure") {
        slugs.add(node.slug);
      } else if (node.kind === "operator") {
        pending.push(...node.operands);
      } else if (!seen.has(node.slug)) {
        seen.add(node.slug);

        const metric = catalog.metrics.get(node.slug);

        if (metric !== undefined) {
          pending.push(metric.expression);
        }
      }
    }

    return [...slugs]
      .toSorted()
      .flatMap((slug) => catalog.measures.get(slug) ?? []);
  }

  /** Whether a group's value is the sum of its subgroups'. */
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

  /** What the expression reads over no events, as its operators work it out. */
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

  /** The catalog as the GraphQL query answers it. */
  public async describe(): Promise<GraphQLData<MetricCatalogEntity>> {
    return this.describeCatalog(await this.getCatalog());
  }

  /** The catalog as the GraphQL query answers it, with metrics in picker order. */
  public describeCatalog(
    catalog: MetricCatalog,
  ): GraphQLData<MetricCatalogEntity> {
    const metrics: GraphQLData<MetricEntity>[] = [];

    for (const metric of this.orderMetrics(catalog)) {
      metrics.push({
        additive: metric.additive,
        icon: metric.icon,
        measures: this.collectMeasures([metric], catalog).map(
          ({ slug }) => slug,
        ),
        name: metric.name,
        note: metric.note,
        slug: metric.slug,
        unit: metric.unit,
      });
    }

    return {
      measures: [...catalog.measures.values()].map((measure) =>
        this.toMeasureEntity(measure),
      ),
      metrics,
    };
  }

  /** The value of an expression, each measure read as `read` says; a zero divisor reads none. */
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

  /** The catalog, loaded on first use and kept; a failed load retries next call. */
  public async getCatalog(): Promise<MetricCatalog> {
    this.loading ??= this.load().catch((error: unknown) => {
      this.loading = null;

      throw error;
    });

    return this.loading;
  }

  /** The metrics in the picker's order, then any other by slug. */
  public orderMetrics(catalog: MetricCatalog): CatalogMetric[] {
    const listed = METRIC_ORDER.flatMap(
      (slug) => catalog.metrics.get(slug) ?? [],
    );
    const others = [...catalog.metrics.values()]
      .filter(({ slug }) => !METRIC_ORDER.includes(slug))
      .toSorted((left, right) => left.slug.localeCompare(right.slug));

    return [...listed, ...others];
  }

  /** Forgets the catalog, so the next call reads the tables again. */
  public reload(): void {
    this.loading = null;
  }

  /** The metrics the slugs name, each once, in order; an unknown slug is a bad request. */
  public resolveMetrics(
    catalog: MetricCatalog,
    slugs: readonly string[],
  ): CatalogMetric[] {
    const metrics: CatalogMetric[] = [];

    for (const slug of new Set(
      slugs.map((name) => METRIC_ALIASES[name] ?? name),
    )) {
      const metric = catalog.metrics.get(slug);

      if (metric === undefined) {
        throw new BadRequestException(
          `Unknown metric "${slug}"; the metrics are ${this.orderMetrics(
            catalog,
          )
            .map((known) => known.slug)
            .join(", ")}.`,
        );
      }

      metrics.push(metric);
    }

    return metrics;
  }
}
