import { Injectable } from "@nestjs/common";

import { PROGRESSIVE_TAG_PATH } from "../../../../../tags/tags.constants";
import { PERIOD_AGGREGATES } from "../../measures.constants";

import { BASE_AGGREGATES, DISTINCT_TAGS_SQL } from "./measure-sql.constants";

import type { TagIndex } from "../../../../../tags/tags.types";
import type { AggregateKind, CatalogMeasure } from "../../measures.types";
import type {
  MeasureSqlOptions,
  MeasureSqlPlan,
  MeasureSqlStatements,
} from "./measure-sql.types";

/**
 * Compiles measures and distinct counts to statements over `spanned`, an event
 * a row, each giving a row a group.
 */
@Injectable()
export class MeasureSqlService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Gives an aggregate a column: a percentile holds its group's values in
   * memory, so it is a statement of its own.
   */
  private addAggregate(
    plan: MeasureSqlPlan,
    key: string,
    options: Readonly<{ aggregate: string; progressive?: boolean }>,
  ): void {
    const { aggregate, progressive = false } = options;

    if (aggregate.includes("percentile")) {
      const sql = `select e.k, ${aggregate} as v from spanned e group by e.k`;

      this.addStatement(plan, key, { progressive, sql });
    } else {
      plan.plain
        .get(progressive)
        ?.push(`${aggregate} as ${this.addColumn(plan, key)}`);
    }
  }

  /** The column named for a key, the next one. */
  private addColumn(plan: MeasureSqlPlan, key: string): string {
    const column = `c${String(plan.columns.size)}`;

    plan.columns.set(key, column);

    return column;
  }

  /** The distinct count of each column, the name column counting events. */
  private addColumns(plan: MeasureSqlPlan, options: MeasureSqlOptions): void {
    for (const column of options.columns) {
      const key = `column:${column}`;

      if (column === "name") {
        const aggregate = "cast(count(*) as double precision)";

        this.addAggregate(plan, key, { aggregate });
      } else {
        const value = this.toColumnValue(column, options.timezone);

        this.addStatement(plan, key, { sql: this.toDistinct(value) });
      }
    }
  }

  /** A measure's column, and its second one inside a During period. */
  private addMeasure(plan: MeasureSqlPlan, measure: CatalogMeasure): void {
    const { progressiveOnly: progressive } = measure;
    const variants: [string, AggregateKind | undefined][] = [
      [measure.slug, measure.aggregate],
      [`period:${measure.slug}`, PERIOD_AGGREGATES[measure.slug]],
    ];

    for (const [key, kind] of variants) {
      if (kind === undefined) {
        continue;
      }

      const sql = this.toOwnStatement(kind, measure);

      if (sql === undefined) {
        const aggregate = this.toAggregate(kind, measure);

        this.addAggregate(plan, key, { aggregate, progressive });
      } else {
        this.addStatement(plan, key, { progressive, sql });
      }
    }
  }

  /** A statement of its own, giving a key's column a row a group. */
  private addStatement(
    plan: MeasureSqlPlan,
    key: string,
    options: Readonly<{ progressive?: boolean; sql: string }>,
  ): void {
    const { progressive = false, sql } = options;
    const column = this.addColumn(plan, key);

    plan.separate.push([
      progressive,
      `select ${column}.k, ${column}.v as ${column} from (${sql}) as ${column}`,
    ]);
  }

  /** Each tag's distinct paths counted, or its events' first place. */
  private addTagged(
    plan: MeasureSqlPlan,
    kind: "place" | "tag",
    tags: MeasureSqlOptions["places"],
  ): void {
    for (const [tag, pairs] of tags) {
      if (pairs.length > 0) {
        const sql = this.toTagged(pairs, kind === "tag" ? "count" : "min");

        this.addStatement(plan, `${kind}:${tag}`, { sql });
      }
    }
  }

  /** One measure over the events of a group, as an aggregate of its rows. */
  private toAggregate(kind: AggregateKind, measure: CatalogMeasure): string {
    const lasting = "case when e.lasting then e.minutes end";
    const read = measure.read ?? "1";
    const clipped = "greatest(0, least(e.t, e.se) - greatest(e.f, e.ss))";
    const aggregates: Readonly<Partial<Record<AggregateKind, string>>> = {
      "clipped-sum": `sum(${clipped}) / 60000`,
      maximum: `max(${read})`,
      minimum: `min(${read})`,
      period: "max(e.se - e.ss) / 60000",
      "progressive-max": `max(${lasting})`,
      "progressive-min": `min(${lasting})`,
      "progressive-percentile": `percentile_cont(${String(measure.argument ?? 0.5)}) within group (order by ${lasting})`,
      sum: `sum(${read})`,
    };

    return `cast(${aggregates[kind] ?? "0"} as double precision)`;
  }

  /** The value of a column whose distinct values are counted. */
  private toColumnValue(column: string, timezone: string): string {
    if (column === "duration") {
      return "e.minutes";
    }

    const instant = column === "end" ? 'e."end"' : "e.start";

    return `date_trunc('minute', timezone('${timezone.replaceAll("'", "''")}', ${instant}))`;
  }

  /** The minutes a group's events cover, overlaps once, by gaps and islands. */
  private toCovered(kind: AggregateKind): string {
    const [start, end] =
      kind === "clipped-union"
        ? ["greatest(e.f, e.ss)", "least(e.t, e.se)"]
        : ["e.f", "e.t"];

    return `select w.k, cast(sum(greatest(0, w.t - greatest(w.f, w.reach))) / 60000 as double precision) as v from (select s.k, s.f, s.t, max(s.t) over (partition by s.k order by s.f rows between unbounded preceding and 1 preceding) as reach from (select e.k, ${start} as f, ${end} as t from spanned e) as s where s.t > s.f) as w group by w.k`;
  }

  /** How many distinct values each group has: two groupings need less memory. */
  private toDistinct(value: string): string {
    return `select d.k, cast(count(d.x) as double precision) as v from (select e.k, ${value} as x from spanned e group by 1, 2) as d group by d.k`;
  }

  /**
   * Splits the pairs so no tag repeats within a layer: a `case` gives one
   * number, and a tag beneath two parents has one a path.
   */
  private toLayers(
    pairs: readonly (readonly [string, number])[],
  ): (readonly [string, number])[][] {
    const layers: (readonly [string, number])[][] = [];
    const seen = new Map<string, number>();

    for (const pair of pairs) {
      const depth = seen.get(pair[0]) ?? 0;

      seen.set(pair[0], depth + 1);
      (layers[depth] ??= []).push(pair);
    }

    return layers;
  }

  /** Each group's events with the number their tags map to in one layer. */
  private toNumbered(layer: readonly (readonly [string, number])[]): string {
    const whens = layer.map(
      ([id, n]) =>
        `when l.tag_id = cast('${id}' as uuid) then cast(${String(n)} as bigint)`,
    );

    // A case, not a join to a list of the tags, holds one hash table less.
    return `select e.k, case ${whens.join(" ")} end as n from spanned e join calendar_event_tags l on l.calendar_event_id = e.id`;
  }

  /** The statement of a kind no single aggregate over the events writes. */
  private toOwnStatement(
    kind: AggregateKind,
    measure: CatalogMeasure,
  ): string | undefined {
    if (kind === "union" || kind === "clipped-union") {
      return this.toCovered(kind);
    }

    if (kind === "distinct-tags") {
      return DISTINCT_TAGS_SQL;
    }

    if (kind === "count-distinct") {
      return this.toDistinct(measure.read ?? "1");
    }

    return kind === "distinct-names" ? this.toDistinct("e.name") : undefined;
  }

  /** The events carrying the Progressive tag, or a tag beneath it. */
  private toProgressive(index: TagIndex): string {
    const ids = [...index.paths]
      .filter(([, paths]) =>
        paths.some(
          ({ path }) =>
            path === PROGRESSIVE_TAG_PATH ||
            path.startsWith(`${PROGRESSIVE_TAG_PATH} / `),
        ),
      )
      .map(([id]) => `l.tag_id = cast('${id}' as uuid)`);
    const where = ids.length === 0 ? "false" : ids.join(" or ");

    // Within the matched starts, so DuckLake skips the other years' files.
    return `select distinct l.calendar_event_id as id from calendar_event_tags l where (${where}) and l."start" >= (select min(start) from matched) and l."start" <= (select max(start) from matched)`;
  }

  /** The planned statements over `spanned`, the grouped aggregates first. */
  private toStatements(
    plan: MeasureSqlPlan,
    options: MeasureSqlOptions,
  ): string[] {
    const { index, source } = options;
    const clauses = (progressive: boolean): string =>
      progressive
        ? `with ${source}, progressive as (${this.toProgressive(index)}), spanned as (select s.* from sourced s join progressive p on p.id = s.id)`
        : `with ${source}, spanned as (select * from sourced)`;
    const grouped = [...plan.plain]
      .filter(([, selected]) => selected.length > 1)
      .map(
        ([progressive, selected]) =>
          `${clauses(progressive)} select ${selected.join(", ")} from spanned e group by e.k`,
      );

    return [
      ...grouped,
      ...plan.separate.map(
        ([progressive, select]) => `${clauses(progressive)} ${select}`,
      ),
    ];
  }

  /** The least number a tag of each group's events maps to, or how many. */
  private toTagged(
    pairs: readonly (readonly [string, number])[],
    aggregate: "count" | "min",
  ): string {
    const numbered = this.toLayers(pairs)
      .map((layer) => this.toNumbered(layer))
      .join(" union all ");

    // Two plain groupings count distinct values in less memory than one.
    return aggregate === "min"
      ? `select m.k, cast(min(m.n) as double precision) as v from (${numbered}) as m where m.n is not null group by m.k`
      : `select d.k, cast(count(*) as double precision) as v from (select m.k, m.n from (${numbered}) as m where m.n is not null group by m.k, m.n) as d group by d.k`;
  }

  // 🌎 Public Methods

  /**
   * The statements measuring every group of `spanned`, each a row a group `k`
   * and small enough for the session's memory cap; a measure that reads the
   * clipped span inside a During period gets a second column, `period:<slug>`.
   */
  public compile(options: MeasureSqlOptions): MeasureSqlStatements {
    const plan: MeasureSqlPlan = {
      columns: new Map(),
      // Statements by their events: every one, or only the progressive ones.
      plain: new Map([
        [false, [...BASE_AGGREGATES]],
        [true, ["e.k"]],
      ]),
      separate: [],
    };

    for (const measure of options.measures) {
      this.addMeasure(plan, measure);
    }

    this.addColumns(plan, options);
    this.addTagged(plan, "tag", options.suffixes);
    this.addTagged(plan, "place", options.places);

    return {
      columns: plan.columns,
      statements: this.toStatements(plan, options),
    };
  }
}
