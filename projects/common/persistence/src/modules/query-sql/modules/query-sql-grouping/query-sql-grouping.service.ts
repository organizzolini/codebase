import { Injectable } from "@nestjs/common";

import { QUERY_SQL_OTHER } from "../../query-sql.constants";
import { QuerySqlEntityService } from "../query-sql-entity/query-sql-entity.service";
import { QuerySqlFilteringService } from "../query-sql-filtering/query-sql-filtering.service";
import { QuerySqlPropertiesService } from "../query-sql-properties/query-sql-properties.service";
import { QuerySqlSelectingService } from "../query-sql-selecting/query-sql-selecting.service";

import { QUERY_SQL_ITEM_COLUMN } from "./query-sql-grouping.constants";

import type { AnalyticalStatement } from "../../../postgresql/postgresql.types";
import type { QuerySqlBinder } from "../../query-sql.entities";
import type {
  QuerySqlGroupingQuery,
  QuerySqlMap,
  QuerySqlMeasure,
} from "../../query-sql.types";
import type { HeadingKey } from "../query-sql-entity/query-sql-entity.types";
import type { ValuesContext } from "../query-sql-filtering/query-sql-filtering.types";
import type {
  GroupingContext,
  GroupingOrder,
  HeadingContext,
  HeadingSql,
} from "./query-sql-grouping.types";

/**
 * Writes a page of one grouping facet's headings, with their counts and metrics,
 * over a project's attribute map.
 */
@Injectable()
export class QuerySqlGroupingService {
  // 🏗 Dependency Injection

  constructor(
    private readonly querySqlEntityService: QuerySqlEntityService,
    private readonly querySqlFilteringService: QuerySqlFilteringService,
    private readonly querySqlPropertiesService: QuerySqlPropertiesService,
    private readonly querySqlSelectingService: QuerySqlSelectingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Refuses a distinct count of an attribute stored as flags.
   * @throws RangeError for a distinct count.
   */
  private assertMeasures(
    field: string,
    measures: readonly QuerySqlMeasure[],
  ): void {
    const distinct = measures.find(
      ({ aggregate }) => aggregate === "count-distinct",
    );
    if (distinct) {
      throw new RangeError(
        `${field} cannot count the distinct values of ${distinct.name}.`,
      );
    }
  }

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
    if (storage?.kind === "flags") {
      this.assertMeasures(field, context.measures);
    }
    if (storage?.kind === "flags" || storage?.kind === "link") {
      return this.valuesHeaded(storage, context);
    }

    return this.keyedHeaded(
      this.querySqlEntityService.compileKey(field, storage, binder),
      context,
    );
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

  /** What a facet's headings are ordered by, and the properties read for them. */
  private orderOf(
    query: QuerySqlGroupingQuery,
    context: Pick<GroupingContext, "binder" | "map">,
  ): GroupingOrder {
    const { field, metrics = [], sorting = [] } = query;
    // What a heading holds itself; any other sort is a property's.
    const columns = new Map(
      ["count", ...metrics.map(({ slug }) => slug)].map((slug) => [
        slug,
        `"${slug}"`,
      ]),
    ).set(field, `"rank"`);
    const properties = this.querySqlPropertiesService.compileProperties(
      query,
      sorting.map((sort) => sort.field).filter((slug) => !columns.has(slug)),
      context,
    );
    const sorted = sorting.map((sort) => {
      const column =
        columns.get(sort.field) ?? properties?.keys.get(sort.field);
      if (column === undefined) {
        throw new RangeError(`Unknown field ${sort.field}.`);
      }

      return `${column} ${sort.order === "ascending" ? "asc" : "desc"} nulls last`;
    });

    // `other` has no rank, so it comes last under every order.
    return { properties, terms: [`"rank" is null`, ...sorted, `"rank"`] };
  }

  /** The statement: metrics over the headings, ordered and paged a path. */
  private pagedFacet(
    clauses: readonly string[],
    query: QuerySqlGroupingQuery,
    context: GroupingOrder & { binder: QuerySqlBinder },
  ): AnalyticalStatement {
    const { binder, properties, terms } = context;
    const formulas = this.querySqlSelectingService.compileMetrics(
      query.metrics,
    );
    const own = ["slug", "count", ...formulas.keys()].map(
      (slug) => `"${slug}"`,
    );
    const { names, source, statements } = this.sourceSql(formulas, properties);
    const pages = this.pagesSql(query, {
      binder,
      columns: [...own, `"rank"`, ...names],
      source,
      terms,
    });
    // Entities are read for the pages alone, unless one orders the headings.
    const isDescribedLast = properties !== undefined && names.length === 0;
    if (isDescribedLast) {
      statements.push(
        `"pagination" as ${pages}`,
        properties.describe(`"pagination"`),
      );
    }
    const columns = [
      ...[`"path"`, `"total"`, `"items"`, ...own].map((name) => `p.${name}`),
      ...(properties?.columns ?? []),
    ];
    const [first = "", ...rest] = terms.map((term) => `p.${term}`);

    return {
      sort: [`p."path"`, first, ...rest, `p."slug"`],
      sql: `with ${[...binder.expressions, ...clauses, ...statements].join(",\n")}
select ${columns.join(", ")}
from ${isDescribedLast ? `"described"` : pages} as p`,
    };
  }

  /** Each path's page of the source's headings, beside its totals. */
  private pagesSql(
    { page, paths = [[]] }: QuerySqlGroupingQuery,
    {
      binder,
      columns,
      source,
      terms,
    }: Pick<GroupingOrder, "terms"> & {
      binder: QuerySqlBinder;
      columns: readonly string[];
      source: string;
    },
  ): string {
    const paged = `order by ${terms.join(", ")} limit ${binder.bind(page.limit, "bigint")} offset ${binder.bind(page.offset, "bigint")}`;
    const pages = paths.map((_path, at) => {
      const kept = `where "path" = ${String(at)}`;

      return `(select ${String(at)} as "path", t."total", k."items", h.* from (select count(*)::integer as "total" from ${source} ${kept}) as t cross join (select coalesce(sum("count"), 0)::integer as "items" from "grouping" ${kept}) as k left join (select ${columns.join(", ")} from ${source} ${kept} ${paged}) as h on true)`;
    });

    return `(${pages.join("\nunion all ")})`;
  }

  /** A heading's row of `values`: its bound slug and rank, `other` having none. */
  private rankedRow(bound: string, slug: string, index: number): string {
    const rank = slug === QUERY_SQL_OTHER ? "null::integer" : String(index);

    return `(${bound}::varchar, ${rank})`;
  }

  /** What the pages read: the headings, with metrics, and entities that order them. */
  private sourceSql(
    formulas: ReadonlyMap<string, string>,
    properties: GroupingOrder["properties"],
  ): { names: readonly string[]; source: string; statements: string[] } {
    const statements: string[] = [];
    let source = `"headed"`;
    if (formulas.size > 0) {
      source = `"metrics"`;
      statements.push(
        `"metrics" as (select "path", "slug", "rank", "count", ${[...formulas.values()].join(", ")} from "headed")`,
      );
    }
    if (properties === undefined || properties.keys.size === 0) {
      return { names: [], source, statements };
    }
    statements.push(properties.describe(source));

    return { names: properties.names, source: `"described"`, statements };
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
    /** A term's grouped column, which the records are then grouped by. */
    const keyOf = (term: string): string => {
      const key = keys.get(term) ?? `"key_${String(keys.size + 1)}"`;
      keys.set(term, key);

      return key;
    };
    /** A term over a record, reading the grouped columns instead. */
    const overKeys = (term: string): string =>
      term.replaceAll(QUERY_SQL_ITEM_COLUMN, (column) => keyOf(column));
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
      ...this.querySqlSelectingService.compileMeasureTotals(
        measures,
        "g",
        keyOf,
      ),
    ];
    const added = measures.filter(
      ({ aggregate }) => aggregate !== "count-distinct",
    );

    return [
      this.groupingSql(keys, { ...context, measures: added }),
      `"headed" as (select ${columns.join(", ")} from "grouping" as g join (values ${ranked.join(", ")}) as h("slug", "rank") on case h."slug" ${cases.join(" ")} end group by g."path", h."slug", h."rank")`,
    ];
  }

  // 🌎 Public Methods

  /**
   * A page of a facet's headings for each `path`: `total`, `items`, `slug`, `count`, metrics, properties.
   * @throws RangeError or Error for a bad query.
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

    const order = this.orderOf(query, { binder, map });

    return this.pagedFacet(headed, query, { binder, ...order });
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
      const { collation, key, slug } = this.querySqlEntityService.compileKey(
        field,
        storage,
        binder,
      );

      return { join: "", rank: `${key}${collation}`, slug: slug(key) };
    }

    const { item, table, value } = storage.table;
    const rows = this.querySqlEntityService.compileLinkRows(storage, binder);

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
