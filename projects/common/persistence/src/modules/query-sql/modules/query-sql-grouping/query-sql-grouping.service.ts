import { Injectable } from "@nestjs/common";

import { QUERY_SQL_OTHER } from "../../query-sql.constants";
import { QuerySqlFilteringService } from "../query-sql-filtering/query-sql-filtering.service";
import { QuerySqlSelectingService } from "../query-sql-selecting/query-sql-selecting.service";

import {
  QUERY_SQL_FACET_COLUMNS,
  QUERY_SQL_ITEM_COLUMN,
} from "./query-sql-grouping.constants";

import type { AnalyticalStatement } from "../../../postgresql/postgresql.types";
import type { QuerySqlBinder } from "../../query-sql.entities";
import type {
  QuerySqlEntity,
  QuerySqlGroupingQuery,
  QuerySqlMap,
  QuerySqlStorage,
} from "../../query-sql.types";
import type { ValuesContext } from "../query-sql-filtering/query-sql-filtering.types";
import type {
  GroupingContext,
  HeadingContext,
  HeadingKey,
  HeadingSql,
  PropertiesSql,
} from "./query-sql-grouping.types";

/**
 * Writes a page of one grouping facet's headings, with their counts and metrics,
 * over a project's attribute map.
 */
@Injectable()
export class QuerySqlGroupingService {
  // 🏗 Dependency Injection

  constructor(
    private readonly querySqlFilteringService: QuerySqlFilteringService,
    private readonly querySqlSelectingService: QuerySqlSelectingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The records kept, counted and measured per path and key.
   */
  private groupingSql(
    keys: ReadonlyMap<string, string>,
    { binder, kept, map, measures }: GroupingContext,
  ): string {
    const selects = [
      `${kept.path} as "path"`,
      ...[...keys].map(([term, key]) => `${term} as ${key}`),
      `count(*) as "count"`,
      ...this.querySqlSelectingService.compileMeasures(measures),
    ];
    // The path, then each key.
    const positions = [1, ...[...keys].map((_entry, at) => at + 2)];

    return `"grouping" as (select ${selects.join(", ")} from ${map.items.from}${binder.joins(map.items.id)}${kept.join} where ${kept.condition} group by ${positions.join(", ")})`;
  }

  /** The facet's headings, by how its attribute is stored. */
  private headedSql(field: string, context: GroupingContext): string[] {
    const { binder, map } = context;
    const storage = map.read(field);
    if (storage?.kind === "flags" || storage?.kind === "link") {
      return this.valuesHeaded(storage, context);
    }

    return this.keyedHeaded(this.keyOf(field, storage, binder), context);
  }

  /** Records grouped by their key once, few groups. */
  private keyedHeaded(
    { collation, key, slug: slugOf }: HeadingKey,
    context: GroupingContext,
  ): string[] {
    const slug = `coalesce(${slugOf(`g."key"`)}, '${QUERY_SQL_OTHER}')`;
    const columns = [
      `g."path"`,
      `${slug} as "slug"`,
      `g."key"${collation} as "rank"`,
      `g."count"::integer as "count"`,
      ...context.measures.map(
        ({ name }) => `g."${name}"::double precision as "${name}"`,
      ),
    ];

    return [
      this.groupingSql(new Map([[key, `"key"`]]), context),
      `"headed" as (select ${columns.join(", ")} from "grouping" as g)`,
    ];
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
        slug:
          storage.type === "double precision"
            ? (key) => this.numberKey(key)
            : (key) => this.textKey(key),
      };
    }

    if (storage.kind === "number") {
      const { slug = (key: string) => this.numberKey(key) } = storage;

      return { collation: "", key: binder.numberOf(storage), slug };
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

  /** Each value's ids, with its slug and rank. */
  private linkRows(
    { idsOf, table, values }: Extract<QuerySqlStorage, { kind: "link" }>,
    binder: QuerySqlBinder,
  ): string[] {
    const rows: string[] = [];
    for (const [index, slug] of values.entries()) {
      for (const id of idsOf(slug)) {
        const bound = this.textSql(binder.bind(slug, "text"));
        rows.push(
          `(${binder.bind(id, table.type)}, ${bound}, ${String(index)})`,
        );
      }
    }

    return rows;
  }

  /** A double's key as its slug: DuckDB writes a whole one as `2.0`, not `2`. */
  private numberKey(key: string): string {
    return String.raw`regexp_replace(${key}::text, '\.0$', '')`;
  }

  /** The statement: metrics over the headings, ordered and paged. */
  private pagedFacet(
    clauses: readonly string[],
    query: QuerySqlGroupingQuery,
    { binder, map }: Pick<GroupingContext, "binder" | "map">,
  ): AnalyticalStatement {
    const { metrics, order, page, paths = [[]] } = query;
    const properties = this.propertiesSql(query, map);
    const formulas = this.querySqlSelectingService.compileMetrics(metrics);
    const source = formulas.size === 0 ? `"headed"` : `"metrics"`;
    const columns = ["slug", "count", ...formulas.keys()].map(
      (column) => `"${column}"`,
    );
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
            `"metrics" as (select "path", "slug", "rank", "count", ${[...formulas.values()].join(", ")} from "headed")`,
          ]),
    ];
    const paged = `order by ${terms.join(", ")} limit ${binder.bind(page.limit, "bigint")} offset ${binder.bind(page.offset, "bigint")}`;
    const pages = paths.map((_path, at) => {
      const own = `where "path" = ${String(at)}`;

      return `(select ${String(at)} as "path", t."total", k."items", h.* from (select count(*)::integer as "total" from ${source} ${own}) as t cross join (select coalesce(sum("count"), 0)::integer as "items" from "grouping" ${own}) as k left join (select ${columns.join(", ")}, "rank" from ${source} ${own} ${paged}) as h on true)`;
    });
    statements.push(`"pagination" as (${pages.join("\nunion all ")})`);
    const [first = "", ...rest] = terms.map((term) => `p.${term}`);

    return {
      sort: [`p."path"`, first, ...rest, `p."slug"`],
      sql: `with ${statements.join(",\n")}
select ${["path", "total", "items"].map((column) => `p."${column}"`).join(", ")}, ${[...columns.map((column) => `p.${column}`), ...properties.columns].join(", ")}
from "pagination" as p${properties.join}`,
    };
  }

  /**
   * The properties of the entities the page's headings stand for.
   * @throws RangeError for a field without an entity or an unknown property.
   */
  private propertiesSql(
    { field, metrics = [], properties = [] }: QuerySqlGroupingQuery,
    map: QuerySqlMap,
  ): PropertiesSql {
    if (properties.length === 0) return { columns: [], join: "" };

    const entity = map.entityOf?.(field);
    if (entity === undefined) {
      throw new RangeError(`${field} has no properties.`);
    }

    const slugs = [...new Set(properties)];
    const named = new Set([
      ...QUERY_SQL_FACET_COLUMNS,
      ...metrics.map(({ slug }) => slug),
    ]);
    const repeated = slugs.find((slug) => named.has(slug));
    if (repeated !== undefined) {
      throw new Error(`Two columns are named ${repeated}.`);
    }

    const key = `(${entity.key})::text`;
    const selects = [
      `${key} as "slug"`,
      ...slugs.map(
        (slug) => `${this.propertyValues(slug, entity)} as "${slug}"`,
      ),
    ];
    const positions = selects.map((_select, index) => String(index + 1));

    return {
      columns: slugs.map((slug) => `e."${slug}"`),
      // One row a key, so none repeats a heading; `other` alone has no rank.
      join: `
left join (select distinct on (${key}) ${selects.join(", ")} from ${entity.from} where ${key} in (select "slug" from "pagination") order by ${positions.join(", ")}) as e on e."slug" = p."slug" and p."rank" is not null`,
    };
  }

  /** A property's values as text: none when all are null, else `''` for a null. */
  private propertyValues(slug: string, entity: QuerySqlEntity): string {
    const terms = entity.termsOf(slug);
    // The slug names a column, so only one the map knows reaches the statement.
    if (terms.length === 0) throw new RangeError(`Unknown property ${slug}.`);
    const missing = terms.map((term) => `(${term}) is null`).join(" and ");
    // An open side is empty, as filters write one.
    const values = terms
      .map((term) => `coalesce((${term})::text, '')`)
      .join(", ");

    return `case when ${missing} then array[]::text[] else array[${values}] end`;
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

  /**
   * Records grouped by the columns their values are read from, few rows, which the headings then
   * join: much faster than an aggregate per heading.
   */
  private valuesHeaded(
    storage: ValuesContext["storage"],
    context: GroupingContext,
  ): string[] {
    const { binder, measures } = context;
    const listed = [...storage.values, QUERY_SQL_OTHER];
    const keys = new Map<string, string>();
    /** A term over a record, reading the grouped columns instead. */
    const overKeys = (term: string): string =>
      term.replaceAll(QUERY_SQL_ITEM_COLUMN, (column) => {
        const key = keys.get(column) ?? `"key_${String(keys.size + 1)}"`;
        keys.set(column, key);

        return key;
      });
    const ranked: string[] = [];
    const cases: string[] = [];
    for (const [index, slug] of listed.entries()) {
      const bound = binder.bind(slug, "text");
      ranked.push(this.rankedRow(bound, slug, index));
      const held = this.querySqlFilteringService.compileValueHeading(slug, {
        binder,
        storage,
      });
      // A `case` beats an `or` of one comparison per heading.
      cases.push(`when ${bound} then ${overKeys(held)}`);
    }

    const columns = [
      `g."path"`,
      `h."slug"`,
      `h."rank"`,
      `sum(g."count")::integer as "count"`,
      ...this.querySqlSelectingService.compileMeasureTotals(measures, "g"),
    ];

    return [
      this.groupingSql(keys, context),
      `"headed" as (select ${columns.join(", ")} from "grouping" as g join (values ${ranked.join(", ")}) as h("slug", "rank") on case h."slug" ${cases.join(" ")} end group by g."path", h."slug", h."rank")`,
    ];
  }

  // 🌎 Public Methods

  /**
   * A page of one facet's headings for each `path`: `total`, `items`, `slug`,
   * `count`, metrics and properties.
   * @throws RangeError for a bad field, value, heading or property.
   */
  public async compileFacet(
    query: QuerySqlGroupingQuery,
    map: QuerySqlMap,
    binder: QuerySqlBinder,
  ): Promise<AnalyticalStatement> {
    const kept = await this.querySqlFilteringService.compileKept(
      query,
      map,
      binder,
    );
    const headed = this.headedSql(query.field, {
      binder,
      kept,
      map,
      measures: this.querySqlSelectingService.collectMeasures(query.metrics),
    });

    return this.pagedFacet(headed, query, { binder, map });
  }

  /**
   * Each record's headings to group by: a row for each, or one of nulls.
   * @throws RangeError for an unknown field or flags.
   */
  public compileHeadingJoin(
    field: string,
    context: HeadingContext,
  ): HeadingSql {
    const { alias, binder, map } = context;
    const { id } = map.items;
    const storage = map.read(field);

    if (storage?.kind !== "link") {
      const { collation, key, slug } = this.keyOf(field, storage, binder);

      return { join: "", rank: `${key}${collation}`, slug: slug(key) };
    }

    const { item, table, value } = storage.table;
    const rows = this.linkRows(storage, binder);

    if (rows.length === 0) {
      return { join: "", rank: "null::integer", slug: "null::varchar" };
    }

    // Several of a record's ids may stand for one heading; else distinct is waste.
    const several = storage.values.some(
      (slug) => storage.idsOf(slug).length > 1,
    );
    // Said again, as the join alone reads every file of the links.
    const ids = storage.values.flatMap((slug) =>
      storage.idsOf(slug).map((held) => binder.bind(held, storage.table.type)),
    );
    const headings = `select ${several ? "distinct " : ""}"linked".${item} as "id", h."slug", h."rank" from ${table} as "linked" join (values ${rows.join(", ")}) as h("value", "slug", "rank") on h."value" = "linked".${value} where "linked".${value} in (${ids.join(", ")})`;

    return {
      join: ` left join (${headings}) as ${alias} on ${alias}."id" = ${id}`,
      rank: `${alias}."rank"`,
      slug: `${alias}."slug"`,
    };
  }
}
