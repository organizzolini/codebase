import { QUERY_SQL_OTHER } from "../../query-sql.constants";
import {
  boundTypeOf,
  compileFilter,
  compileHeading,
  compileValueHeading,
} from "../query-sql-filter/query-sql-filter.utilities";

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
  KeyWriting,
  LevelContext,
} from "./query-sql-level.types";

// 🌎 Public Functions

/**
 * A page of one level's headings: `total`, `items`, `slug`, `count`, metrics.
 * @throws RangeError for a bad field, value or heading.
 */
export async function compileLevel(
  query: QuerySqlLevelQuery,
  map: QuerySqlMap,
  binder: QuerySqlBinder,
): Promise<AnalyticalStatement> {
  const conditions = await Promise.all([
    compileFilter(query.filter, map, binder),
    ...(query.path ?? []).map(async (heading) =>
      compileHeading(heading, map, binder),
    ),
  ]);
  const headings = [...new Set(query.headings)];
  // Bound as text like a filter's values, so refused alike.
  for (const heading of headings) boundTypeOf(heading, "text");
  const headed = headedSql(query.field, {
    binder,
    condition: conditions.join(" and "),
    headings,
    map,
    measures: measuresOf(query.metrics),
  });

  return pagedLevel(headed, query, binder);
}

// 🔏 Private Functions

/** Each measure over `source`'s column of its name, as a double. */
function aggregated(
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
function flagsHeaded(
  storage: Extract<QuerySqlStorage, { kind: "flags" }>,
  context: LevelContext,
): HeadedSql {
  const { binder, headings, map, measures } = context;
  const listed = listedOf(headings, storage.values);
  const keys = new Map<string, string>();
  /** A term over a record, reading the grouped columns instead. */
  const overKeys = (term: string): string =>
    term.replaceAll(QUERY_SQL_ITEM_COLUMN, (column) => {
      const key = keys.get(column) ?? `"key_${String(keys.size + 1)}"`;
      keys.set(column, key);

      return key;
    });
  const other = listed.includes(QUERY_SQL_OTHER) ? storage.other : undefined;
  // The same condition as opening a heading, read from the grouped columns.
  const grouped = {
    ...storage,
    columnOf: (slug: string) => overKeys(storage.columnOf(slug)),
    ...(other === undefined ? {} : { other: overKeys(other) }),
  };
  const ranked: string[] = [];
  const cases: string[] = [];
  for (const [index, slug] of listed.entries()) {
    const bound = binder.bind(slug, "text");
    ranked.push(rankedRow(bound, slug, index));
    const held = compileValueHeading(slug, { binder, map, storage: grouped });
    // A `case` beats an `or` of one comparison per heading.
    cases.push(`when ${bound} then ${held}`);
  }

  const columns = [
    `h."slug"`,
    `h."rank"`,
    `sum(g."count")::integer as "count"`,
    ...aggregated(measures, "g."),
  ];

  return {
    clauses: [
      groupingSql(keys, context),
      `"headed" as (select ${columns.join(", ")} from "grouping" as g join (values ${ranked.join(", ")}) as h("slug", "rank") on case h."slug" ${cases.join(" ")} end group by h."slug", h."rank")`,
    ],
    items: QUERY_SQL_GROUPED_ITEMS,
  };
}

/**
 * The records kept, counted and measured per key. No row when none is kept, even
 * with nothing to group by.
 */
function groupingSql(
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
function headedSql(field: string, context: LevelContext): HeadedSql {
  const { binder, map } = context;
  const storage = map.read(field);
  if (storage === undefined) throw new RangeError(`Unknown field ${field}.`);
  if (storage.kind === "flags") return flagsHeaded(storage, context);
  if (storage.kind === "link") return linkHeaded(storage, context);
  if (storage.kind === "column") {
    // Text sorts by its bytes, as DuckDB does, on either database.
    const collation = storage.type === "text" ? ` collate "C"` : "";
    // DuckDB writes a whole double as `2.0`, Postgres as `2`.
    const slug =
      storage.type === "double precision"
        ? (key: string): string =>
            String.raw`regexp_replace(${key}::text, '\.0$', '')`
        : textKey;

    return keyedHeaded(storage.sql, { collation, slug }, context);
  }
  const key = storage.headings?.(binder);
  if (key !== undefined) {
    const slug = storage.slug ?? textKey;

    return keyedHeaded(key, { collation: "", slug }, context);
  }

  throw new RangeError(`${field} cannot be grouped by.`);
}

/** Records grouped by their key once; the chosen keys join those few groups. */
function keyedHeaded(
  key: string,
  { collation, slug: slugOf }: KeyWriting,
  context: LevelContext,
): HeadedSql {
  const { binder, headings, measures } = context;
  const slug = `coalesce(${slugOf(`g."key"`)}, '${QUERY_SQL_OTHER}')`;
  const ranked = headings.map((heading, index) =>
    rankedRow(binder.bind(heading, "text"), heading, index),
  );
  const isChosen = ranked.length > 0;
  const columns = [
    isChosen ? `h."slug"` : `${slug} as "slug"`,
    isChosen ? `h."rank"` : `g."key"${collation} as "rank"`,
    `g."count"::integer as "count"`,
    ...measures.map(({ name }) => `g."${name}"::double precision as "${name}"`),
  ];
  const join = isChosen
    ? ` join (values ${ranked.join(", ")}) as h("slug", "rank") on ${slug} = h."slug"`
    : "";

  return {
    clauses: [
      groupingSql(new Map([[key, `"key"`]]), context),
      `"headed" as (select ${columns.join(", ")} from "grouping" as g${join})`,
    ],
    items: QUERY_SQL_GROUPED_ITEMS,
  };
}

/** Each record once under every heading it links to, however many ids do. */
function linkHeaded(
  storage: Extract<QuerySqlStorage, { kind: "link" }>,
  { binder, condition, headings, map, measures }: LevelContext,
): HeadedSql {
  const { item, table, value } = storage;
  const listed = listedOf(headings, storage.values);
  const links = linkRows(storage, listed, binder);
  const matched: string[] = [];
  if (links.length > 0) {
    matched.push(
      `select distinct f.*, h."slug", h."rank" from "filtering" as f join ${table} as "linked" on "linked".${item} = f."id" join (values ${links.join(", ")}) as h("value", "slug", "rank") on "linked".${value} = h."value"`,
    );
  }
  if (listed.includes(QUERY_SQL_OTHER)) {
    const own = { ...map, items: { ...map.items, id: `f."id"` } };
    const held = compileValueHeading(QUERY_SQL_OTHER, {
      binder,
      map: own,
      storage,
    });
    const slug = textSql(binder.bind(QUERY_SQL_OTHER, "text"));
    matched.push(
      `select f.*, ${slug} as "slug", null::integer as "rank" from "filtering" as f where ${held}`,
    );
  }
  if (matched.length === 0) {
    matched.push(
      `select f.*, null::text as "slug", null::integer as "rank" from "filtering" as f where false`,
    );
  }

  const selects = [
    `${map.items.id} as "id"`,
    ...measures.map(({ name, sql }) => `${sql} as "${name}"`),
  ];
  const columns = [`count(*)::integer as "count"`, ...aggregated(measures, "")];

  return {
    clauses: [
      `"filtering" as (select ${selects.join(", ")} from ${map.items.from} where ${condition})`,
      `"matched" as (${matched.join(" union all ")})`,
      `"headed" as (select "slug", "rank", ${columns.join(", ")} from "matched" group by "slug", "rank")`,
    ],
    items: `count(*)::integer as "items" from "filtering"`,
  };
}

/** Each listed value's ids, with its slug and rank. */
function linkRows(
  { idsOf, type }: Extract<QuerySqlStorage, { kind: "link" }>,
  listed: readonly string[],
  binder: QuerySqlBinder,
): string[] {
  const rows: string[] = [];
  for (const [index, slug] of listed.entries()) {
    if (slug === QUERY_SQL_OTHER) continue;
    for (const id of idsOf(slug)) {
      const bound = textSql(binder.bind(slug, "text"));
      rows.push(`(${binder.bind(id, type)}, ${bound}, ${String(index)})`);
    }
  }

  return rows;
}

/** The chosen headings, or every value and `other`. */
function listedOf(
  headings: readonly string[],
  values: readonly string[],
): readonly string[] {
  return headings.length === 0 ? [...values, QUERY_SQL_OTHER] : headings;
}

/** The metrics' measures, each once by name. */
function measuresOf(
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
function pagedLevel(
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
function rankedRow(bound: string, slug: string, index: number): string {
  const rank = slug === QUERY_SQL_OTHER ? "null::integer" : String(index);

  return `(${textSql(bound)}, ${rank})`;
}

/** A key as its slug, when nothing else writes it. */
function textKey(key: string): string {
  return `${key}::text`;
}

/** A bound text in a result, which DuckDB types only when cast. */
function textSql(bound: string): string {
  return `${bound}::varchar`;
}
