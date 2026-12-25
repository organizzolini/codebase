import {
  compileFilter,
  compileHeading,
  compileValueHeading,
} from "../query-sql-filter/query-sql-filter.utilities";

import type { AnalyticalStatement } from "../../../postgresql/postgresql.types";
import type { QuerySqlBinder } from "../../query-sql.entities";
import type {
  QuerySqlMap,
  QuerySqlPageQuery,
  QuerySqlPaging,
  QuerySqlPagingRequest,
  QuerySqlSortKey,
} from "../../query-sql.types";

// 🌎 Public Functions

/**
 * A page of the records `filter` and `path` keep: `total` and `id`.
 * @throws RangeError for a bad field, value or sorting.
 */
export async function compilePage(
  query: QuerySqlPageQuery,
  map: QuerySqlMap,
  binder: QuerySqlBinder,
): Promise<AnalyticalStatement> {
  const conditions = await Promise.all([
    compileFilter(query.filter, map, binder),
    ...(query.path ?? []).map(async (heading) =>
      compileHeading(heading, map, binder),
    ),
  ]);
  const columns = [`${map.items.id} as "id"`];
  const sorted = [
    ...(query.sorting ?? []).map(({ field, order }) => ({
      direction: order === "ascending" ? ("asc" as const) : ("desc" as const),
      field,
      term: sortTerm(field, map, binder),
    })),
    ...map.ties.map((term) => ({
      direction: "asc" as const,
      field: undefined,
      term,
    })),
  ];
  const keys: QuerySqlSortKey[] = [];
  for (const { direction, field, term } of sorted) {
    // The id is selected already, and a copy of it costs a scan.
    const isId = term === map.items.id;
    const name = isId ? `"id"` : `"key_${String(columns.length)}"`;
    if (!isId) columns.push(`${term} as ${name}`);
    keys.push({ direction, field, name });
  }
  const request = { ...query.page, binder, keys, source: `"sorting"` };
  const { clauses, total } = map.paging?.(request) ?? offsetPaging(request);
  const statements = [
    ...binder.expressions,
    `"sorting" as (select ${columns.join(", ")} from ${map.items.from} where ${conditions.join(" and ")})`,
    ...clauses,
  ];

  return {
    sort: [`p."position"`, `p."id"`],
    sql: `with ${statements.join(",\n")}
select t."total", p."id"
from (select (${total})::integer as "total") as t
left join "pagination" as p on true`,
  };
}

// 🔏 Private Functions

/** A plain offset over every kept record, numbering only the page's rows. */
function offsetPaging({
  binder,
  keys,
  limit,
  offset,
  source,
}: QuerySqlPagingRequest): QuerySqlPaging {
  const order = keys
    .map(({ direction, name }) => `${name} ${direction} nulls last`)
    .join(", ");
  // Limited before numbering, so only the rows up to the page are ordered.
  const page = `select * from ${source} order by ${order} limit ${binder.bind(limit, "bigint")} offset ${binder.bind(offset, "bigint")}`;

  return {
    clauses: [
      `"pagination" as (select "id", row_number() over (order by ${order}) as "position" from (${page}) as s)`,
    ],
    total: `select count(*) from ${source}`,
  };
}

/** The term records are sorted by, null for a record with no value. */
function sortTerm(
  field: string,
  map: QuerySqlMap,
  binder: QuerySqlBinder,
): string {
  const storage = map.read(field);
  if (storage === undefined) throw new RangeError(`Unknown field ${field}.`);
  if (storage.kind === "column") {
    // Text sorts by its bytes, as DuckDB does, on either database.
    return storage.type === "text" ? `${storage.sql} collate "C"` : storage.sql;
  }
  if (storage.kind === "custom") {
    const key = storage.sortKey?.(binder);
    if (key !== undefined) return key;

    throw new RangeError(`${field} cannot be sorted by.`);
  }
  // The place of the first value held, in menu order.
  const places: string[] = [];
  for (const [place, slug] of storage.values.entries()) {
    const held = compileValueHeading(slug, { binder, map, storage });
    places.push(`when ${held} then ${String(place)}`);
  }

  return `case ${places.join(" ")} end`;
}
