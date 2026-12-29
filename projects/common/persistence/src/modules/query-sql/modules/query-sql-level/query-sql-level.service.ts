import { Injectable } from "@nestjs/common";

import { QUERY_SQL_OTHER } from "../../query-sql.constants";
import { QuerySqlFilterService } from "../query-sql-filter/query-sql-filter.service";

import {
  QUERY_SQL_GROUPED_ITEMS,
  QUERY_SQL_ITEM_COLUMN,
} from "./query-sql-level.constants";

import type { AnalyticalStatement } from "../../../postgresql/postgresql.types";
import type { QuerySqlBinder } from "../../query-sql.entities";
import type {
  QuerySqlLevelQuery,
  QuerySqlMap,
  QuerySqlMeasure,
  QuerySqlStorage,
} from "../../query-sql.types";
import type {
  HeadedSql,
  HeadingContext,
  HeadingKey,
  HeadingSql,
  LevelContext,
} from "./query-sql-level.types";

/**
 * Writes a page of one grouping level's headings, with their counts and metrics,
 * over a project's attribute map.
 */
@Injectable()
export class QuerySqlLevelService {
  // 🏗 Dependency Injection

  constructor(private readonly querySqlFilterService: QuerySqlFilterService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Each measure over `source`'s column of its name, as a double. */
  private aggregated(
    measures: readonly QuerySqlMeasure[],
    source: string,
  ): string[] {
    return measures.map(
      ({ aggregate, name }) =>
        `${aggregate}(${source}"${name}")::double precision as "${name}"`,
    );
  }

  /**
   * Records grouped by the flag columns read, few rows, which the headings then
   * join: much faster than an aggregate per heading.
   */
  private flagsHeaded(
    storage: Extract<QuerySqlStorage, { kind: "flags" }>,
    context: LevelContext,
  ): HeadedSql {
    const { binder, map, measures } = context;
    const listed = [...storage.values, QUERY_SQL_OTHER];
    const keys = new Map<string, string>();
    /** A term over a record, reading the grouped columns instead. */
    const overKeys = (term: string): string =>
      term.replaceAll(QUERY_SQL_ITEM_COLUMN, (column) => {
        const key = keys.get(column) ?? `"key_${String(keys.size + 1)}"`;
        keys.set(column, key);

        return key;
      });
    // The same condition as opening a heading, read from the grouped columns.
    const grouped = {
      ...storage,
      columnOf: (slug: string) => overKeys(storage.columnOf(slug)),
    };
    const ranked: string[] = [];
    const cases: string[] = [];
    for (const [index, slug] of listed.entries()) {
      const bound = binder.bind(slug, "text");
      ranked.push(this.rankedRow(bound, slug, index));
      const held = this.querySqlFilterService.compileValueHeading(slug, {
        binder,
        map,
        storage: grouped,
      });
      // A `case` beats an `or` of one comparison per heading.
      cases.push(`when ${bound} then ${held}`);
    }

    const columns = [
      `h."slug"`,
      `h."rank"`,
      `sum(g."count")::integer as "count"`,
      ...this.aggregated(measures, "g."),
    ];

    return {
      clauses: [
        this.groupingSql(keys, context),
        `"headed" as (select ${columns.join(", ")} from "grouping" as g join (values ${ranked.join(", ")}) as h("slug", "rank") on case h."slug" ${cases.join(" ")} end group by h."slug", h."rank")`,
      ],
      items: QUERY_SQL_GROUPED_ITEMS,
    };
  }

  /**
   * The records kept, counted and measured per key. No row when none is kept, even
   * with nothing to group by.
   */
  private groupingSql(
    keys: ReadonlyMap<string, string>,
    { condition, map, measures }: LevelContext,
  ): string {
    const selects = [
      ...[...keys].map(([term, key]) => `${term} as ${key}`),
      `count(*) as "count"`,
      ...measures.map(
        ({ aggregate, name, sql }) => `${aggregate}(${sql}) as "${name}"`,
      ),
    ];
    const positions = [...keys].map((_entry, index) => String(index + 1));
    const groupBy = keys.size === 0 ? "" : ` group by ${positions.join(", ")}`;

    return `"grouping" as (select ${selects.join(", ")} from ${map.items.from} where ${condition}${groupBy} having count(*) > 0)`;
  }

  /** The level's headings, by how its attribute is stored. */
  private headedSql(field: string, context: LevelContext): HeadedSql {
    const { binder, map } = context;
    const storage = map.read(field);
    if (storage?.kind === "flags") return this.flagsHeaded(storage, context);
    if (storage?.kind === "link") return this.linkHeaded(field, context);

    return this.keyedHeaded(this.keyOf(field, storage, binder), context);
  }

  /** Records grouped by their key once, few groups. */
  private keyedHeaded(
    { collation, key, slug: slugOf }: HeadingKey,
    context: LevelContext,
  ): HeadedSql {
    const slug = `coalesce(${slugOf(`g."key"`)}, '${QUERY_SQL_OTHER}')`;
    const columns = [
      `${slug} as "slug"`,
      `g."key"${collation} as "rank"`,
      `g."count"::integer as "count"`,
      ...context.measures.map(
        ({ name }) => `g."${name}"::double precision as "${name}"`,
      ),
    ];

    return {
      clauses: [
        this.groupingSql(new Map([[key, `"key"`]]), context),
        `"headed" as (select ${columns.join(", ")} from "grouping" as g)`,
      ],
      items: QUERY_SQL_GROUPED_ITEMS,
    };
  }

  /**
   * The one key an attribute heads each record by, stored or a project's own.
   * @throws RangeError for a field without one.
   */
  private keyOf(
    field: string,
    storage: QuerySqlStorage | undefined,
    binder: QuerySqlBinder,
  ): HeadingKey {
    if (storage === undefined) throw new RangeError(`Unknown field ${field}.`);

    if (storage.kind === "column") {
      return {
        // Text sorts by its bytes, as DuckDB does, on either database.
        collation: storage.type === "text" ? ` collate "C"` : "",
        key: storage.sql,
        // DuckDB writes a whole double as `2.0`, Postgres as `2`.
        slug:
          storage.type === "double precision"
            ? (key) => String.raw`regexp_replace(${key}::text, '\.0$', '')`
            : (key) => this.textKey(key),
      };
    }

    const key =
      storage.kind === "custom" ? storage.headings?.(binder) : undefined;

    if (storage.kind !== "custom" || key === undefined) {
      throw new RangeError(`${field} cannot be grouped by.`);
    }

    return {
      collation: "",
      key,
      slug: storage.slug ?? ((text) => this.textKey(text)),
    };
  }

  /** Each record counted under every heading it links to, or `other`. */
  private linkHeaded(
    field: string,
    { binder, condition, map, measures }: LevelContext,
  ): HeadedSql {
    const { join, rank, slug } = this.compileHeadingJoin(field, {
      alias: `"matched"`,
      binder,
      map: { ...map, items: { from: `"filtering" as f`, id: `f."id"` } },
    });
    const selects = [
      `${map.items.id} as "id"`,
      ...measures.map(({ name, sql }) => `${sql} as "${name}"`),
    ];
    const columns = [
      `coalesce(${slug}, '${QUERY_SQL_OTHER}') as "slug"`,
      `${rank} as "rank"`,
      `count(*)::integer as "count"`,
      ...this.aggregated(measures, "f."),
    ];

    return {
      clauses: [
        `"filtering" as (select ${selects.join(", ")} from ${map.items.from} where ${condition})`,
        `"headed" as (select ${columns.join(", ")} from "filtering" as f${join} group by 1, 2)`,
      ],
      items: `count(*)::integer as "items" from "filtering"`,
    };
  }

  /** Each value's ids, with its slug and rank. */
  private linkRows(
    { idsOf, type, values }: Extract<QuerySqlStorage, { kind: "link" }>,
    binder: QuerySqlBinder,
  ): string[] {
    const rows: string[] = [];
    for (const [index, slug] of values.entries()) {
      for (const id of idsOf(slug)) {
        const bound = this.textSql(binder.bind(slug, "text"));
        rows.push(`(${binder.bind(id, type)}, ${bound}, ${String(index)})`);
      }
    }

    return rows;
  }

  /** The metrics' measures, each once by name. */
  private measuresOf(
    metrics: QuerySqlLevelQuery["metrics"] = [],
  ): QuerySqlMeasure[] {
    const named = new Map<string, QuerySqlMeasure>();
    for (const measure of metrics.flatMap((metric) => metric.measures)) {
      const first = named.get(measure.name) ?? measure;
      if (first.aggregate !== measure.aggregate || first.sql !== measure.sql) {
        throw new Error(`Two measures are named ${measure.name}.`);
      }
      named.set(measure.name, measure);
    }

    return [...named.values()];
  }

  /** The statement: metrics over the headings, ordered and paged. */
  private pagedLevel(
    { clauses, items }: HeadedSql,
    { metrics = [], order, page }: QuerySqlLevelQuery,
    binder: QuerySqlBinder,
  ): AnalyticalStatement {
    const formulas = new Map(metrics.map(({ slug, sql }) => [slug, sql]));
    const measured = [...formulas].map(
      ([slug, sql]) => `(${sql})::double precision as "${slug}"`,
    );
    const source = formulas.size === 0 ? `"headed"` : `"metrics"`;
    // `other` has no rank, so it comes last under every order.
    const terms = [`"rank" is null`, `"rank"`];
    if (order) {
      terms.splice(1, 0, `"count" ${order === "ascending" ? "asc" : "desc"}`);
    }
    const statements = [
      ...binder.expressions,
      ...clauses,
      ...(formulas.size === 0
        ? []
        : [
            `"metrics" as (select "slug", "rank", "count", ${measured.join(", ")} from "headed")`,
          ]),
      `"pagination" as (select * from ${source} order by ${terms.join(", ")} limit ${binder.bind(page.limit, "bigint")} offset ${binder.bind(page.offset, "bigint")})`,
    ];
    const columns = ["slug", "count", ...formulas.keys()].map(
      (column) => `p."${column}"`,
    );
    const [first = "", ...rest] = terms.map((term) => `p.${term}`);

    return {
      sort: [first, ...rest, `p."slug"`],
      sql: `with ${statements.join(",\n")}
select t."total", k."items", ${columns.join(", ")}
from (select count(*)::integer as "total" from ${source}) as t
cross join (select ${items}) as k
left join "pagination" as p on true`,
    };
  }

  /** A heading's row of `values`: its bound slug and rank, `other` having none. */
  private rankedRow(bound: string, slug: string, index: number): string {
    const rank = slug === QUERY_SQL_OTHER ? "null::integer" : String(index);

    return `(${this.textSql(bound)}, ${rank})`;
  }

  /** A key as its slug, when nothing else writes it. */
  private textKey(key: string): string {
    return `${key}::text`;
  }

  /** A bound text in a result, which DuckDB types only when cast. */
  private textSql(bound: string): string {
    return `${bound}::varchar`;
  }

  // 🌎 Public Methods

  /**
   * Each record's headings to group by: a row for each, or one of nulls.
   * @throws RangeError for an unknown field or flags.
   */
  public compileHeadingJoin(
    field: string,
    context: HeadingContext,
  ): HeadingSql {
    const { alias, binder, map } = context;
    const { from, id } = map.items;
    const storage = map.read(field);

    if (storage?.kind !== "link") {
      const { collation, key, slug } = this.keyOf(field, storage, binder);

      return { join: "", rank: `${key}${collation}`, slug: slug(key) };
    }

    const { item, table, value } = storage;
    const rows = this.linkRows(storage, binder);

    if (rows.length === 0) {
      return { join: "", rank: "null::integer", slug: "null::varchar" };
    }

    // Several of a record's ids may stand for one heading; else distinct is waste.
    const several = storage.values.some(
      (slug) => storage.idsOf(slug).length > 1,
    );
    const headings = `select ${several ? "distinct " : ""}${id} as "id", h."slug", h."rank" from ${from} join ${table} as "linked" on "linked".${item} = ${id} join (values ${rows.join(", ")}) as h("value", "slug", "rank") on "linked".${value} = h."value"`;

    return {
      join: ` left join (${headings}) as ${alias} on ${alias}."id" = ${id}`,
      rank: `${alias}."rank"`,
      slug: `${alias}."slug"`,
    };
  }

  /**
   * A page of one level's headings: `total`, `items`, `slug`, `count`, metrics.
   * @throws RangeError for a bad field, value or heading.
   */
  public async compileLevel(
    query: QuerySqlLevelQuery,
    map: QuerySqlMap,
    binder: QuerySqlBinder,
  ): Promise<AnalyticalStatement> {
    const conditions = await Promise.all([
      this.querySqlFilterService.compileFilter(query.filter, map, binder),
      ...(query.path ?? []).map(async (heading) =>
        this.querySqlFilterService.compileHeading(heading, map, binder),
      ),
    ]);
    const headed = this.headedSql(query.field, {
      binder,
      condition: conditions.join(" and "),
      map,
      measures: this.measuresOf(query.metrics),
    });

    return this.pagedLevel(headed, query, binder);
  }
}
