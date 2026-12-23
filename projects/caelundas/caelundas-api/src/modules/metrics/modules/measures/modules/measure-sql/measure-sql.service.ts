import { Injectable } from "@nestjs/common";

import { TAG_PREFIX } from "../../../../../events/modules/grouping/grouping.constants";
import {
  PATH_SEPARATOR,
  PROGRESSIVE_TAG_PATH,
} from "../../../../../tags/tags.constants";
import { PERIOD_AGGREGATES } from "../../measures.constants";

import {
  BASE_AGGREGATES,
  BASE_COLUMNS,
  NAME_VALUE,
} from "./measure-sql.constants";

import type { TagIndex } from "../../../../../tags/tags.types";
import type { AggregateKind, CatalogMeasure } from "../../measures.types";
import type {
  MeasureSqlOptions,
  MeasureSqlPlan,
  MeasureSqlRelations,
} from "./measure-sql.types";

/**
 * Compiles measures and distinct counts to CTEs over `spanned`, an event a row
 * under its group `k`, joined into `measured`, a row a group. Every aggregate
 * shares one of three groupings, so the statement fits the memory cap.
 */
@Injectable()
export class MeasureSqlService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Adds an aggregate of a group's rows. */
  private addAggregate(
    plan: MeasureSqlPlan,
    key: string,
    aggregate: string,
  ): void {
    plan.plain.push(`${aggregate} as ${this.addColumn(plan, key)}`);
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
        this.addAggregate(plan, key, "cast(count(*) as double precision)");
      } else {
        this.addValue(plan, key, this.toColumnValue(column));
      }
    }
  }

  /** Each tag counted by `unique-tags`, one number each. */
  private addCounted(plan: MeasureSqlPlan, index: TagIndex): void {
    for (const slot of plan.counted) {
      [...index.paths.keys()].forEach((id, n) => {
        plan.tagged.push(`(cast('${id}' as uuid), ${slot}, ${String(n)})`);
      });
    }
  }

  /** The covered minutes of a kind's intervals, one window for them all. */
  private addCovered(
    plan: MeasureSqlPlan,
    key: string,
    options: Readonly<{ kind: AggregateKind; progressive: boolean }>,
  ): void {
    const clipped = String(options.kind === "clipped-union");
    const slot = this.addSlot(plan, key);

    plan.covered.push(`(${slot}, ${clipped}, ${String(options.progressive)})`);
  }

  /** One kind of a measure, in the grouping that computes it. */
  private addKind(
    plan: MeasureSqlPlan,
    options: Readonly<{
      key: string;
      kind: AggregateKind;
      measure: CatalogMeasure;
    }>,
  ): void {
    const { key, kind, measure } = options;

    switch (kind) {
      case "clipped-union":
      case "union": {
        const progressive = measure.progressiveOnly;

        this.addCovered(plan, key, { kind, progressive });

        break;
      }
      case "count-distinct": {
        const read = measure.read ?? "1";
        const day = `cast(extract(epoch from ${read}) / 86400 as bigint)`;

        this.addValue(plan, key, day);

        break;
      }
      case "distinct-names": {
        // `named` numbers the names, so the grouping holds no text.
        this.addValue(plan, key, NAME_VALUE);

        break;
      }
      case "distinct-tags": {
        plan.counted.push(this.addSlot(plan, key));

        break;
      }
      case "clipped-sum":
      case "maximum":
      case "minimum":
      case "period":
      case "progressive-count":
      case "progressive-max":
      case "progressive-min":
      case "progressive-percentile":
      case "sum": {
        this.addAggregate(plan, key, this.toAggregate(kind, measure));
      }
    }
  }

  /** A measure's column, and its second one inside a During period. */
  private addMeasure(plan: MeasureSqlPlan, measure: CatalogMeasure): void {
    const variants: [string, AggregateKind | undefined][] = [
      [measure.slug, measure.aggregate],
      [`period:${measure.slug}`, PERIOD_AGGREGATES[measure.slug]],
    ];

    for (const [key, kind] of variants) {
      if (kind !== undefined) {
        this.addKind(plan, { key, kind, measure });
      }
    }
  }

  /** The least place of each group's tags, per tag a sort reads. */
  private addPlaces(
    plan: MeasureSqlPlan,
    places: MeasureSqlOptions["places"],
  ): void {
    for (const [tag, column] of places) {
      const aggregate = `cast(min(e.${column}) as double precision)`;

      this.addAggregate(plan, `place:${tag}`, aggregate);
    }
  }

  /** The column of a value `pivoted` reads from its groupings' rows. */
  private addSlot(plan: MeasureSqlPlan, key: string): string {
    const column = this.addColumn(plan, key);

    plan.pivoted.push(column);

    return column.slice(1);
  }

  /**
   * Each span's events in a group, running from its first day through its
   * last, counted in the groups' own grouping; a repeated span counts once.
   */
  private addSpans(
    plan: MeasureSqlPlan,
    spans: MeasureSqlOptions["spans"],
  ): void {
    const asked = new Map(
      spans.map((span) => [`span:${span.first}:${span.last}`, span]),
    );

    for (const [key, { first, last }] of asked) {
      const through = `e.start_local_day <= cast('${first}' as date) and e.through_day >= cast('${last}' as date)`;

      this.addAggregate(
        plan,
        key,
        `cast(count(case when ${through} then 1 end) as double precision)`,
      );
    }
  }

  /** Each tag's distinct paths counted among each group's events. */
  private addTags(plan: MeasureSqlPlan, options: MeasureSqlOptions): void {
    for (const tag of options.tags) {
      const pairs = this.listSuffixes(tag, options.index);

      if (pairs.length > 0) {
        const slot = this.addSlot(plan, `tag:${tag}`);

        plan.tagged.push(
          ...pairs.map(
            ([id, n]) => `(cast('${id}' as uuid), ${slot}, ${String(n)})`,
          ),
        );
      }
    }
  }

  /** A value of each event, counted distinct among each group's. */
  private addValue(plan: MeasureSqlPlan, key: string, value: string): void {
    const slot = this.addSlot(plan, key);

    plan.valued.push({ slot, value });
  }

  /** The numbers of the distinct paths beneath each path of a counted tag. */
  private listSuffixes(
    tag: string,
    index: TagIndex,
  ): (readonly [string, number])[] {
    const id = index.idByKey.get(tag.replace(TAG_PREFIX, ""));
    const prefixes = (id === undefined ? [] : (index.paths.get(id) ?? [])).map(
      ({ path }) => `${path}${PATH_SEPARATOR}`,
    );
    const numbers = new Map<string, number>();
    const pairs: (readonly [string, number])[] = [];

    for (const [tagId, paths] of index.paths) {
      for (const { path } of paths) {
        for (const prefix of prefixes) {
          if (path.startsWith(prefix)) {
            const suffix = path.slice(prefix.length);
            const number = numbers.get(suffix) ?? numbers.size;

            numbers.set(suffix, number);
            pairs.push([tagId, number]);
          }
        }
      }
    }

    return pairs;
  }

  /** One measure over the events of a group, as an aggregate of its rows. */
  private toAggregate(kind: AggregateKind, measure: CatalogMeasure): string {
    const only = (value: string): string =>
      measure.progressiveOnly
        ? `case when e.progressive then ${value} end`
        : value;
    const lasting = "case when e.lasting then e.minutes end";
    const read = only(measure.read ?? "1");
    const clipped = only("greatest(0, least(e.t, e.se) - greatest(e.f, e.ss))");
    const aggregates: Readonly<Partial<Record<AggregateKind, string>>> = {
      "clipped-sum": `sum(${clipped}) / 60000`,
      maximum: `max(${read})`,
      minimum: `min(${read})`,
      period: "max(e.se - e.ss) / 60000",
      "progressive-count": "count(case when e.lasting then 1 end)",
      "progressive-max": `max(${only(lasting)})`,
      "progressive-min": `min(${only(lasting)})`,
      "progressive-percentile": `percentile_cont(${String(measure.argument ?? 0.5)}) within group (order by ${only(lasting)})`,
      sum: `sum(${read})`,
    };

    return `cast(${aggregates[kind] ?? "0"} as double precision)`;
  }

  /** The value of a column whose distinct values are counted, -1 for an open edge. */
  private toColumnValue(column: string): string {
    if (column === "duration") {
      return "coalesce(e.minutes, -1)";
    }

    const instant = column === "end" ? 'e."end"' : "e.start";

    return `coalesce(cast(extract(epoch from date_trunc('minute', timezone(e.zone, ${instant}))) as bigint), -1)`;
  }

  /**
   * One branch for every covered interval and one window over them; a branch
   * a column would hold more memory than the cap has.
   */
  private toCovered(plan: MeasureSqlPlan): string[] {
    if (plan.covered.length === 0) {
      return [];
    }

    // Only a progressive-only measure gives `measurable` that column.
    const where = plan.covered.some((row) => row.endsWith("true)"))
      ? " where e.progressive or not c.progressive"
      : "";
    const intervals = `select e.k, c.slot, case when c.clipped then greatest(e.f, e.ss) else e.f end as f, case when c.clipped then least(e.t, e.se) else e.t end as t from measurable e cross join (values ${plan.covered.join(", ")}) as c(slot, clipped, progressive)${where}`;
    const columns =
      "max(s.t) over (partition by s.k, s.slot order by s.f rows between unbounded preceding and 1 preceding) as reach";

    return [
      `select w.k, w.slot, cast(sum(greatest(0, w.t - greatest(w.f, w.reach))) / 60000 as double precision) as v from (select s.k, s.slot, s.f, s.t, ${columns} from (${intervals}) as s where s.t > s.f) as w group by w.k, w.slot`,
    ];
  }

  /**
   * The distinct values counted: one branch for the events' own, one join for
   * every tag, since a branch a column would hold more memory than the cap has.
   */
  private toDistinct(plan: MeasureSqlPlan): string[] {
    const branches: string[] = [];

    if (plan.valued.length > 0) {
      const cases = plan.valued.map(
        ({ slot, value }) => `when ${slot} then ${value}`,
      );
      const slots = plan.valued.map(({ slot }) => `(${slot})`);
      const named = plan.valued.some(({ value }) => value === NAME_VALUE)
        ? " join (select q.name, row_number() over () as n from (select distinct name from matched) as q) as named on named.name = e.name"
        : "";

      branches.push(
        `select e.k, c.slot, case c.slot ${cases.join(" ")} end as x from measurable e${named} cross join (values ${slots.join(", ")}) as c(slot)`,
      );
    }

    if (plan.tagged.length > 0) {
      const whole = plan.counted.map((slot) => ` or v.slot = ${slot}`).join("");

      branches.push(
        `select e.k, v.slot, cast(v.x as bigint) as x from measurable e join links l on l.calendar_event_id = e.id join (values ${plan.tagged.join(", ")}) as v(tag_id, slot, x) on v.tag_id = l.tag_id where e.k <> ''${whole}`,
      );
    }

    return branches.length === 0
      ? []
      : [
          `select d.k, d.slot, cast(count(*) as double precision) as v from (select u.k, u.slot, u.x from (${branches.join(" union all ")}) as u where u.x is not null group by u.k, u.slot, u.x) as d group by d.k, d.slot`,
        ];
  }

  /** The distinct and covered values, a column each, a row a group. */
  private toPivot(plan: MeasureSqlPlan): string[] {
    const parts = [...this.toDistinct(plan), ...this.toCovered(plan)];
    const columns = plan.pivoted.map(
      (column) =>
        `max(case when q.slot = ${column.slice(1)} then q.v end) as ${column}`,
    );

    return parts.length === 0
      ? []
      : [
          `pivoted as (select q.k, ${columns.join(", ")} from (${parts.join(" union all ")}) as q group by q.k)`,
        ];
  }

  /** The events carrying the Progressive tag, or a tag beneath it. */
  private toProgressive(index: TagIndex): string {
    const ids = [...index.paths]
      .filter(([, paths]) =>
        paths.some(
          ({ path }) =>
            path === PROGRESSIVE_TAG_PATH ||
            path.startsWith(`${PROGRESSIVE_TAG_PATH}${PATH_SEPARATOR}`),
        ),
      )
      .map(([id]) => `l.tag_id = cast('${id}' as uuid)`);
    const where = ids.length === 0 ? "false" : ids.join(" or ");

    return `select distinct l.calendar_event_id as id from links l where (${where})`;
  }

  /** The planned CTEs, ending in `measured`. */
  private toRelations(
    plan: MeasureSqlPlan,
    options: MeasureSqlOptions,
  ): MeasureSqlRelations {
    const progressive = options.measures.some(
      (measure) => measure.progressiveOnly,
    );
    const measurable = progressive
      ? `select s.*, p.id is not null as progressive from spanned s left join (${this.toProgressive(options.index)}) p on p.id = s.id`
      : "select * from spanned";
    const pivot = this.toPivot(plan);
    const values = [...BASE_COLUMNS, ...plan.columns.values()];
    const join =
      pivot.length > 0 ? " left join pivoted on pivoted.k = plain.k" : "";

    return {
      clauses: [
        // Read by every grouping, so its joins run once.
        `measurable as materialized (${measurable})`,
        `plain as (select ${plan.plain.join(", ")} from measurable e group by e.k)`,
        ...pivot,
        `measured as materialized (select plain.k, ${values.join(", ")} from plain${join})`,
      ],
      columns: plan.columns,
      values,
    };
  }

  // 🌎 Public Methods

  /**
   * The CTEs measuring every group of `spanned`; a measure that reads the
   * clipped span inside a During period gets a second column, `period:<slug>`.
   */
  public compile(options: MeasureSqlOptions): MeasureSqlRelations {
    const plan: MeasureSqlPlan = {
      columns: new Map(),
      counted: [],
      covered: [],
      pivoted: [],
      plain: [...BASE_AGGREGATES],
      tagged: [],
      valued: [],
    };

    for (const measure of options.measures) {
      this.addMeasure(plan, measure);
    }

    this.addColumns(plan, options);
    this.addTags(plan, options);
    this.addCounted(plan, options.index);
    this.addPlaces(plan, options.places);
    this.addSpans(plan, options.spans);

    return this.toRelations(plan, options);
  }
}
