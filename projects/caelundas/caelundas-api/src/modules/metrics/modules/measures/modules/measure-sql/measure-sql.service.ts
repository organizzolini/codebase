import { Injectable } from "@nestjs/common";

import { TAG_PREFIX } from "../../../../../events/modules/grouping/grouping.constants";
import {
  PATH_SEPARATOR,
  PROGRESSIVE_TAG_PATH,
} from "../../../../../tags/tags.constants";
import { EMPTY_VALUES, PERIOD_AGGREGATES } from "../../measures.constants";

import { REACH_SQL, SORT_COLUMNS, toNamedSql } from "./measure-sql.constants";

import type { TagIndex } from "../../../../../tags/tags.types";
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
          : `coalesce(cast(extract(epoch from date_trunc('minute', timezone(${zone()}, ${instant}))) as bigint), -1)`;
      const count =
        column === "name" ? "count(*)" : `count(distinct ${value()})`;

      return [`distinct_${column}`, `cast(${count} as double precision)`];
    });
  }

  /**
   * The minutes the union of each group's intervals covers, clipped to the
   * measured span when `clipped`, else to the period of a During group.
   */
  private compileCovered(
    measure: CatalogMeasure,
    options: MeasureSqlOptions,
  ): Column {
    const { isSpanned, keys } = options;
    const during =
      isSpanned && PERIOD_AGGREGATES[measure.slug] === "clipped-union";
    const clip = (bound: string, value: string): string => {
      if (measure.aggregate === "clipped-union") {
        return bound;
      }

      return during
        ? `case when e.during then ${bound} else ${value} end`
        : value;
    };
    const from = clip("greatest(e.f, e.ss)", "e.f");
    const to = clip("least(e.t, e.se)", "e.t");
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
    const { isSpanned, measures, spanLength } = options;
    const plain: Column[] = [];
    const joined: Column[] = [];

    for (const measure of measures) {
      const { aggregate, slug } = measure;

      if (aggregate === "union" || aggregate === "clipped-union") {
        joined.push(this.compileCovered(measure, options));
      } else if (aggregate === "distinct-tags") {
        joined.push(this.compileTagged(options, [slug, "l.tag_id", ""]));
      } else {
        const period = isSpanned ? PERIOD_AGGREGATES[slug] : undefined;
        const value = this.compileAggregate(aggregate, measure, spanLength);
        const during =
          period === undefined
            ? value
            : `case when max(cast(e.during as integer)) = 1 then ${this.compileAggregate(period, measure, spanLength)} else ${value} end`;

        plain.push([slug, this.toEmptied(aggregate, during)]);
      }
    }

    return { joined, plain };
  }

  /** The count of the distinct paths beneath each counted tag. */
  private compilePaths(options: MeasureSqlOptions): Column[] {
    return options.tags.flatMap((tag, at) => {
      const pairs = this.listSuffixes(tag, options.index);

      // A tag with no path beneath it counts none.
      if (pairs.length === 0) {
        return [];
      }

      const values = ` join (values ${pairs.join(", ")}) as p(tag_id, path) on p.tag_id = l.tag_id`;
      const name = `distinct_tag${String(at)}`;

      return [this.compileTagged(options, [name, "p.path", values])];
    });
  }

  /** The distinct tags of each group, or the distinct paths beneath a tag. */
  private compileTagged(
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

  /** The events carrying the Progressive tag, or a tag beneath it. */
  private listProgressive(index: TagIndex): string[] {
    return [...index.paths]
      .filter(([, paths]) =>
        paths.some(
          ({ path }) =>
            path === PROGRESSIVE_TAG_PATH ||
            path.startsWith(`${PROGRESSIVE_TAG_PATH}${PATH_SEPARATOR}`),
        ),
      )
      .map(([id]) => id);
  }

  /** The numbers of the distinct paths beneath each path of a counted tag. */
  private listSuffixes(tag: string, index: TagIndex): string[] {
    const id = index.idByKey.get(tag.replace(TAG_PREFIX, ""));
    const prefixes = (id === undefined ? [] : (index.paths.get(id) ?? [])).map(
      ({ path }) => `${path}${PATH_SEPARATOR}`,
    );
    const numbers = new Map<string, number>();
    const pairs: string[] = [];

    for (const [tagId, paths] of index.paths) {
      for (const { path } of paths) {
        for (const prefix of prefixes) {
          if (path.startsWith(prefix)) {
            const suffix = path.slice(prefix.length);
            const number = numbers.get(suffix) ?? numbers.size;

            numbers.set(suffix, number);
            pairs.push(`(cast('${tagId}' as uuid), ${String(number)})`);
          }
        }
      }
    }

    return pairs;
  }

  /** A measure read over no value as its kind reads no events. */
  private toEmptied(kind: AggregateKind, value: string): string {
    const empty = EMPTY_VALUES[kind];

    return empty === null || kind === "period"
      ? value
      : `coalesce(${value}, ${String(empty)})`;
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
    const tagged = this.compilePaths(options);

    return {
      carried: [...carried, ...tagged].map(([name]) => name),
      sql: this.toSelect(
        options.keys,
        [...carried, ...plain],
        [...joined, ...tagged],
      ),
    };
  }

  /** Whether an event carries a Progressive tag, as a condition on `e`. */
  public compileProgressive(index: TagIndex, links: string): string {
    const ids = this.listProgressive(index).map(
      (id) => `l.tag_id = cast('${id}' as uuid)`,
    );
    const where = ids.length === 0 ? "false" : ids.join(" or ");

    return `e.id in (select l.calendar_event_id from ${links} l where ${where}) as progressive`;
  }
}
