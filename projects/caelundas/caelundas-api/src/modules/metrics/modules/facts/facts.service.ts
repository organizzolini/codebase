import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import {
  CalendarEvent,
  CalendarEventFact,
  Filter,
  Group,
} from "@codebase/caelundas-db";

import {
  CALENDAR_FIELD_IDS,
  CALENDAR_OPERATORS,
} from "../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { MeasuresService } from "../measures/measures.service";

import {
  FACTS_DAY_GROUP,
  FACTS_FIELDS,
  FACTS_KEYS,
  FACTS_OPERATORS,
  FACTS_PRESENCE_MEASURE,
} from "./facts.constants";

import type { EventFilterGroup } from "../../../filtering/filtering.types";
import type { EventGroupLevel } from "../../../grouping/grouping.types";
import type {
  CatalogMeasure,
  ExpressionNode,
  MetricCatalog,
} from "../measures/measures.types";
import type {
  FactsField,
  FactsMeasured,
  FactsPlan,
  FactsQuery,
  FactsRow,
} from "./facts.types";
import type { SelectQueryBuilder } from "typeorm";

/**
 * Measures metrics over whole days in the database: the stored facts of the
 * days in range, plus the events that start earlier and reach into it, with
 * each metric's expression tree and each measure's SQL composed from the catalog.
 */
@Injectable()
export class FactsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(CalendarEvent)
    private readonly events: Repository<CalendarEvent>,
    @InjectRepository(CalendarEventFact)
    private readonly facts: Repository<CalendarEventFact>,
    private readonly measuresService: MeasuresService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The value of a measure over the parts: its aggregate merging the days' values, none over no rows, a sum reading zero. */
  private combine(measure: CatalogMeasure, parameter: string): string {
    const merged = `${String(measure.stored?.aggregate)}(case when p.measure_id = :${parameter} then p.measurement end)`;

    return measure.stored?.aggregate === "sum"
      ? `coalesce(${merged}, 0)`
      : merged;
  }

  /** An expression tree as one SQL expression over the parts, each measure read through its parameter. */
  private compile(
    node: ExpressionNode,
    catalog: MetricCatalog,
    parameters: ReadonlyMap<string, string>,
  ): string {
    if (node.kind === "operator") {
      const [left = "null", right = "null"] = node.operands.map((operand) =>
        this.compile(operand, catalog, parameters),
      );

      return FACTS_OPERATORS[node.operator](left, right);
    }

    if (node.kind === "metric") {
      const metric = catalog.metrics.get(node.slug);

      return metric === undefined
        ? "null"
        : this.compile(metric.expression, catalog, parameters);
    }

    const measure = catalog.measures.get(node.slug);
    const parameter = parameters.get(node.slug);

    return measure === undefined || parameter === undefined
      ? "null"
      : this.combine(measure, parameter);
  }

  /** The stored facts of the day filters in range, one row a day and measure. */
  private partOfFacts(): SelectQueryBuilder<CalendarEventFact> {
    return this.facts
      .createQueryBuilder("f")
      .innerJoin(Filter, "d", "d.id = f.filterId")
      .innerJoin(Group, "g", "g.id = d.groupId and g.slug = :dayGroup")
      .select("cast(d.date as date)", "day")
      .addSelect("cast(f.measureId as uuid)", "measure_id")
      .addSelect("cast(f.measurement as double precision)", "measurement")
      .where("d.date between :from and :to")
      .andWhere("f.measureId in (:...ids)");
  }

  /** What one measure makes of the events that start before the range and reach into it, a row a start day. */
  private partOfOverlap(
    measure: CatalogMeasure,
    parameter: string,
  ): SelectQueryBuilder<CalendarEvent> {
    const { aggregate, expression, predicate } = measure.stored ?? {
      aggregate: "sum",
      expression: "null",
      predicate: null,
    };
    const input =
      predicate === null
        ? expression
        : `case when ${predicate} then ${expression} end`;

    return this.events
      .createQueryBuilder("e")
      .select("e.start_local_day", "day")
      .addSelect(`cast(:${parameter} as uuid)`, "measure_id")
      .addSelect(
        `cast(${aggregate}(${input}) as double precision)`,
        "measurement",
      )
      .where("e.start_local_day < :from")
      .andWhere("e.end_local_day >= :from")
      .groupBy("e.start_local_day");
  }

  /** The parts a query unions, the parameter each measure is read through, and the values bound to them. */
  private planParts(query: FactsQuery): FactsPlan {
    const { catalog, dates, metrics } = query;
    const measures = [
      ...new Set([
        ...this.measuresService.collectMeasures(metrics, catalog),
        ...[catalog.measures.get(FACTS_PRESENCE_MEASURE)].flatMap(
          (found) => found ?? [],
        ),
      ]),
    ];
    const named = measures.map((measure, index) => ({
      measure,
      parameter: `m${String(index)}`,
    }));

    return {
      names: new Map(
        named.map(({ measure, parameter }) => [measure.slug, parameter]),
      ),
      parameters: {
        dayGroup: FACTS_DAY_GROUP,
        from: dates[0],
        ids: measures.map(({ id }) => id),
        to: dates[1],
        ...Object.fromEntries<string>(
          named.map(({ measure, parameter }): [string, string] => [
            parameter,
            measure.id,
          ]),
        ),
      },
      union: this.unionParts(named),
    };
  }

  /** A raw row's metric values in order; a missing one reads none. */
  private readValues(
    row: FactsRow | undefined,
    count: number,
  ): (null | number)[] {
    return Array.from({ length: count }, (_unused, index) => {
      const value = row?.[`v${String(index)}`];

      return value === null || value === undefined ? null : Number(value);
    });
  }

  /** The statement of the values of each group of days, keyed by the calendar field, for the days that had events. */
  private selectGroups(
    query: FactsQuery,
    plan: FactsPlan,
    field: FactsField,
  ): SelectQueryBuilder<object> {
    return this.selectValues(query, plan.names, plan.union)
      .setParameters(plan.parameters)
      .addSelect(FACTS_KEYS[field], "key")
      .groupBy("key")
      .having(
        `sum(case when p.measure_id = :${plan.names.get(FACTS_PRESENCE_MEASURE) ?? ""} then 1 else 0 end) > 0`,
      )
      .orderBy("key");
  }

  /** A statement over the union of every part, selecting each metric's value as `v0`, `v1`, and on. */
  private selectValues(
    query: FactsQuery,
    names: ReadonlyMap<string, string>,
    union: string,
  ): SelectQueryBuilder<object> {
    const selection = this.events.manager
      .createQueryBuilder()
      .from(`(${union})`, "p");

    for (const [index, metric] of query.metrics.entries()) {
      const value = this.compile(metric.expression, query.catalog, names);

      selection.addSelect(
        `cast(${value} as double precision)`,
        `v${String(index)}`,
      );
    }

    return selection;
  }

  /** The statements that make up the parts, the stored facts and each measure's overlap, joined into one. */
  private unionParts(
    named: readonly { measure: CatalogMeasure; parameter: string }[],
  ): string {
    return [
      this.partOfFacts(),
      ...named.map(({ measure, parameter }) =>
        this.partOfOverlap(measure, parameter),
      ),
    ]
      .map((part) => part.getQuery())
      .join(" union all ");
  }

  // 🌎 Public Methods

  /**
   * Whether the facts answer a query: every measure its metrics read is
   * stored, and so is the one that says a day had events.
   */
  public canMeasure(query: Pick<FactsQuery, "catalog" | "metrics">): boolean {
    const { catalog, metrics } = query;

    return (
      (catalog.measures.get(FACTS_PRESENCE_MEASURE)?.stored ?? null) !== null &&
      this.measuresService
        .collectMeasures(metrics, catalog)
        .every(({ stored }) => stored !== null)
    );
  }

  /**
   * The metrics over the days of the range, and over each group of days when
   * a field is given, as one statement each.
   */
  public async measure(query: FactsQuery): Promise<FactsMeasured> {
    const { field, metrics } = query;
    const plan = this.planParts(query);
    const count = metrics.length;
    const total = this.selectValues(
      query,
      plan.names,
      plan.union,
    ).setParameters(plan.parameters);

    if (field === null) {
      return {
        groups: [],
        total: this.readValues(await total.getRawOne<FactsRow>(), count),
      };
    }

    const rows = await this.selectGroups(
      query,
      plan,
      field,
    ).getRawMany<FactsRow>();

    return {
      groups: rows.map((row) => ({
        key: String(row["key"]),
        values: this.readValues(row, count),
      })),
      total: this.readValues(await total.getRawOne<FactsRow>(), count),
    };
  }

  /**
   * The calendar field a grouping asks the facts for, `null` for none, and
   * `undefined` when the facts cannot answer: anything other than one date
   * between rule in the filter, or a grouping that is not one plain calendar field.
   */
  public readField(
    filter: EventFilterGroup | null,
    grouping: readonly EventGroupLevel[],
  ): FactsField | null | undefined {
    const [only] =
      filter?.combinator === "and" &&
      filter.rules.length === 1 &&
      filter.groups.length === 0
        ? filter.rules
        : [];

    if (
      only === undefined ||
      only.negated ||
      only.operator !== CALENDAR_OPERATORS.between ||
      only.path.join(".") !== CALENDAR_FIELD_IDS.date ||
      grouping.length > 1
    ) {
      return undefined;
    }

    const [level] = grouping;

    if (level === undefined) {
      return null;
    }

    if (level.tags.length > 0) {
      return undefined;
    }

    return FACTS_FIELDS.find((field) => field === level.field);
  }
}
