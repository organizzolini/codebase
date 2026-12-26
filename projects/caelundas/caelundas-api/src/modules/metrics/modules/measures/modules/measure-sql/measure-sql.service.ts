import { Injectable } from "@nestjs/common";

import { PROGRESSIVE_ATTRIBUTE_KEY } from "../../../../../attributes/attributes.constants";
import { ATTRIBUTE_PREFIX } from "../../../../../events/modules/grouping/grouping.constants";
import { EMPTY_VALUES } from "../../measures.constants";

import { REACH_SQL, SORT_COLUMNS, toNamedSql } from "./measure-sql.constants";

import type { AttributeIndex } from "../../../../../attributes/attributes.types";
import type { AggregateKind, CatalogMeasure } from "../../measures.types";
import type {
  Column,
  MeasureSqlOptions,
  MeasureSqlRelation,
} from "./measure-sql.types";

/**
 * Compiles measures and distinct counts to the select of `measures`, a row a
 * group of `grouping e`: aggregates over it, and subqueries joined by key.
 */
@Injectable()
export class MeasureSqlService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One measure over a group's events, as an aggregate of its rows. */
  private compileAggregate(
    kind: AggregateKind,
    measure: CatalogMeasure,
    spanLength: string,
  ): string {
    const only = (value: string): string =>
      measure.progressiveOnly
        ? `case when e.progressive then ${value} end`
        : value;
    const lasting = "case when e.lasting then e.minutes end";
    const read = measure.read ?? "1";
    const clipped = only("greatest(0, least(e.t, e.se) - greatest(e.f, e.ss))");
    const aggregates: Readonly<Partial<Record<AggregateKind, string>>> = {
      "clipped-sum": `sum(${clipped}) / 60000`,
      // An open edge's day is infinite: no day.
      "count-distinct": `count(distinct case when isfinite(${read}) then ${read} end)`,
      "distinct-names": "count(distinct e.name)",
      maximum: `max(${only(read)})`,
      minimum: `min(${only(read)})`,
      period: `coalesce(max(e.se - e.ss), ${spanLength}) / 60000`,
      "progressive-count": "count(case when e.lasting then 1 end)",
      "progressive-max": `max(${only(lasting)})`,
      "progressive-min": `min(${only(lasting)})`,
      "progressive-percentile": `percentile_cont(${String(measure.argument ?? 0.5)}) within group (order by ${only(lasting)})`,
      sum: `sum(${only(read)})`,
    };

    return `cast(${aggregates[kind] ?? "0"} as double precision)`;
  }

  /** The distinct attributes of each group, or the distinct values of a field. */
  private compileAttributed(
    options: MeasureSqlOptions,
    [name, counted, values]: readonly [string, string, string],
  ): Column {
    const from = `grouping e join ${options.links} l on l.calendar_event_id = e.id${values}`;

    return this.toJoined(options.keys, [
      name,
      `cast(count(distinct ${counted}) as double precision)`,
      from,
    ]);
  }

  /** What each group reads beside its measures: size, counts, sort columns. */
  private compileCarried(options: MeasureSqlOptions): Column[] {
    return [
      ["size", "cast(count(*) as double precision)"],
      ...this.compileColumns(options),
      ...[...options.places.values()].map((place): Column => [
        place,
        `cast(min(e.${place}) as double precision)`,
      ]),
      ...[...options.sorts].flatMap((sort): Column[] => {
        const column = SORT_COLUMNS[sort];

        return column === undefined ? [] : [column];
      }),
    ];
  }

  /** The distinct count of each column, the name column counting events. */
  private compileColumns({ columns, zone }: MeasureSqlOptions): Column[] {
    return columns.map((column) => {
      const instant = column === "end" ? 'e."end"' : "e.start";
      const value = (): string =>
        column === "duration"
          ? "coalesce(e.minutes, -1)"
          : `coalesce(cast(extract(epoch from date_trunc('minute', timezone(${zone}, ${instant}))) as bigint), -1)`;
      const count =
        column === "name" ? "count(*)" : `count(distinct ${value()})`;

      return [`distinct_${column}`, `cast(${count} as double precision)`];
    });
  }

  /**
   * The minutes the union of each group's intervals covers, clipped to the
   * measured span for a clipped measure.
   */
  private compileCovered(
    measure: CatalogMeasure,
    options: MeasureSqlOptions,
  ): Column {
    const { keys } = options;
    const isClipped = measure.aggregate === "clipped-union";
    const from = isClipped ? "greatest(e.f, e.ss)" : "e.f";
    const to = isClipped ? "least(e.t, e.se)" : "e.t";
    const where = measure.progressiveOnly ? " where e.progressive" : "";
    const listed = keys.map((key) => `e.${key}, `).join("");
    const partition =
      keys.length === 0 ? "" : `partition by ${keys.join(", ")} `;
    const intervals = `select ${listed}${toNamedSql(from, "f")}, ${toNamedSql(to, "t")} from grouping e${where}`;
    // An interval adds only what reaches past every one starting before it.
    const reached = `select *, max(t) over (${partition}order by f ${REACH_SQL} from (${intervals}) as i where t > f`;

    return this.toJoined(keys, [
      measure.slug,
      "cast(sum(greatest(0, t - greatest(f, reach))) / 60000 as double precision)",
      `(${reached}) as w`,
    ]);
  }

  /** Each measure as an aggregate of `grouping`, or as a subquery of its own. */
  private compileMeasures(
    options: MeasureSqlOptions,
  ): Record<"joined" | "plain", Column[]> {
    const { measures, spanLength } = options;
    const plain: Column[] = [];
    const joined: Column[] = [];

    for (const measure of measures) {
      const { aggregate, slug } = measure;

      if (aggregate === "union" || aggregate === "clipped-union") {
        joined.push(this.compileCovered(measure, options));
      } else if (aggregate === "distinct-attributes") {
        joined.push(
          this.compileAttributed(options, [slug, "l.attribute_id", ""]),
        );
      } else {
        const value = this.compileAggregate(aggregate, measure, spanLength);

        plain.push([slug, this.toEmptied(aggregate, value)]);
      }
    }

    return { joined, plain };
  }

  /** The count of each counted field's distinct values. */
  private compileValues(options: MeasureSqlOptions): Column[] {
    return options.attributes.flatMap((attribute, at) => {
      const pairs = this.listValues(attribute, options.index);

      // An attribute with no values counts none.
      if (pairs.length === 0) {
        return [];
      }

      const values = ` join (values ${pairs.join(", ")}) as p(attribute_id, path) on p.attribute_id = l.attribute_id`;
      const name = `distinct_attribute${String(at)}`;

      return [this.compileAttributed(options, [name, "p.path", values])];
    });
  }

  /** The numbers of a counted field's values; a value has none. */
  private listValues(attribute: string, index: AttributeIndex): string[] {
    const id = index.idByKey.get(attribute.replace(ATTRIBUTE_PREFIX, ""));

    return (index.children.get(id ?? "") ?? []).map(
      (value, number) => `(cast('${value}' as uuid), ${String(number)})`,
    );
  }

  /** A measure read over no value as its kind reads no events. */
  private toEmptied(kind: AggregateKind, value: string): string {
    const empty = EMPTY_VALUES[kind];

    return empty === null ? value : `coalesce(${value}, ${String(empty)})`;
  }

  /** A subquery giving `value` as `name`, a row a group. */
  private toJoined(
    keys: readonly string[],
    [name, value, from]: readonly [string, string, string],
  ): Column {
    const listed = keys.join(", ");
    const [selected, grouped] =
      keys.length === 0 ? ["", ""] : [`${listed}, `, ` group by ${listed}`];

    return [
      name,
      `select ${selected}${value} as "${name}" from ${from}${grouped}`,
    ];
  }

  /** The aggregates of `grouping`, joined to each subquery by the keys. */
  private toSelect(
    keys: readonly string[],
    plain: readonly Column[],
    joined: readonly Column[],
  ): string {
    const listed = keys.join(", ");
    const aggregates = [
      ...keys,
      ...plain.map(([name, value]) => `${value} as "${name}"`),
    ].join(", ");
    const grouped = keys.length === 0 ? "" : ` group by ${listed}`;
    const select = `select ${aggregates} from grouping e${grouped}`;

    if (joined.length === 0) {
      return select;
    }

    // A group a subquery has no row for counts none.
    const on = keys.length === 0 ? "on true" : `using (${listed})`;
    const values = joined.map(
      ([name], at) => `coalesce(j${String(at)}."${name}", 0) as "${name}"`,
    );
    const joins = joined.map(
      ([, sql], at) => ` left join (${sql}) as j${String(at)} ${on}`,
    );

    return `select plain.*, ${values.join(", ")} from (${select}) as plain${joins.join("")}`;
  }

  // 🌎 Public Methods

  /** The select of `measures`: a row a group, and one for no keys. */
  public compile(options: MeasureSqlOptions): MeasureSqlRelation {
    const carried = this.compileCarried(options);
    const { joined, plain } = this.compileMeasures(options);
    const attributed = this.compileValues(options);

    return {
      carried: [...carried, ...attributed].map(([name]) => name),
      sql: this.toSelect(
        options.keys,
        [...carried, ...plain],
        [...joined, ...attributed],
      ),
    };
  }

  /** Whether an event carries a Progressive attribute, as a condition on `e`. */
  public compileProgressive(index: AttributeIndex, links: string): string {
    const id = index.idByKey.get(PROGRESSIVE_ATTRIBUTE_KEY);
    const where =
      id === undefined ? "false" : `l.attribute_id = cast('${id}' as uuid)`;

    return `e.id in (select l.calendar_event_id from ${links} l where ${where}) as progressive`;
  }
}
