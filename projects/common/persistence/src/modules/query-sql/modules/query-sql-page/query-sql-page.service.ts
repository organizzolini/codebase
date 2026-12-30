import { Injectable } from "@nestjs/common";

import { QuerySqlFilterService } from "../query-sql-filter/query-sql-filter.service";

import type { AnalyticalStatement } from "../../../postgresql/postgresql.types";
import type { QuerySqlBinder } from "../../query-sql.entities";
import type {
  QuerySqlMap,
  QuerySqlPageQuery,
  QuerySqlPaging,
  QuerySqlPagingRequest,
  QuerySqlSortKey,
  QuerySqlStorage,
} from "../../query-sql.types";

/**
 * Writes a sorted page of record ids, with their total and the query's own
 * columns, over a project's attribute map.
 */
@Injectable()
export class QuerySqlPageService {
  // 🏗 Dependency Injection

  constructor(private readonly querySqlFilterService: QuerySqlFilterService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A plain offset over every kept record, numbering only the page's rows. */
  private offsetPaging({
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

  /** The place of the first value a record holds, in menu order. */
  private placeTerm(
    storage: Extract<QuerySqlStorage, { kind: "flags" | "link" }>,
    binder: QuerySqlBinder,
  ): string {
    if (storage.kind === "link") {
      const { idsOf, table, values } = storage;
      const places = values.flatMap((slug, place) =>
        idsOf(slug).map((id): [string, number] => [id, place]),
      );

      // Reversed, so an id two values share keeps its first place.
      return binder.least(table, new Map(places.toReversed()));
    }
    const places = storage.values.map((slug, place) => {
      const held = this.querySqlFilterService.compileValueHeading(slug, {
        binder,
        storage,
      });

      return `when ${held} then ${String(place)}`;
    });

    return `case ${places.join(" ")} end`;
  }

  /**
   * What "sorting" selects, the sort keys' names there, and the final select's
   * reading of the query's own columns.
   */
  private selectTerms(
    sorted: readonly (Omit<QuerySqlSortKey, "name"> & { term: string })[],
    own: QuerySqlPageQuery["columns"],
    { binder, id }: { binder: QuerySqlBinder; id: string },
  ): { columns: string[]; keys: QuerySqlSortKey[]; read: string[] } {
    // Each a term and its name in "sorting".
    const selected: [string, string][] = [[id, `"id"`]];
    const keys = sorted.map(({ direction, field, term }) => {
      // The id is selected already, and a copy of it costs a scan.
      const name = term === id ? `"id"` : `"key_${String(selected.length)}"`;
      if (term !== id) selected.push([term, name]);

      return { direction, field, name };
    });
    const read = Object.entries(own ?? {}).map(([column, termOf]) => {
      const term = termOf(binder);
      let name = selected.find(([other]) => other === term)?.[1];
      if (name === undefined) {
        name = `"column_${String(selected.length)}"`;
        selected.push([term, name]);
      }

      return `, s.${name} as "${column}"`;
    });

    return {
      columns: selected.map(([term, name]) => `${term} as ${name}`),
      keys,
      read,
    };
  }

  /** The term records are sorted by, null for a record with no value. */
  private sortTerm(
    field: string,
    map: QuerySqlMap,
    binder: QuerySqlBinder,
  ): string {
    const storage = map.read(field);
    if (storage === undefined) throw new RangeError(`Unknown field ${field}.`);
    if (storage.kind === "column") {
      // Text sorts by its bytes, as DuckDB does, on either database.
      return storage.type === "text"
        ? `${storage.sql} collate "C"`
        : storage.sql;
    }
    if (storage.kind === "custom") {
      const key = storage.sortKey?.(binder);
      if (key !== undefined) return key;

      throw new RangeError(`${field} cannot be sorted by.`);
    }
    if (storage.kind === "number") return binder.numberOf(storage);

    return this.placeTerm(storage, binder);
  }

  // 🌎 Public Methods

  /**
   * A page of the records `filter` and `path` keep: `total`, `id` and `columns`.
   * @throws RangeError for a bad field, value or sorting.
   */
  public async compilePage(
    query: QuerySqlPageQuery,
    map: QuerySqlMap,
    binder: QuerySqlBinder,
  ): Promise<AnalyticalStatement> {
    const conditions = await Promise.all([
      this.querySqlFilterService.compileFilter(query.filter, map, binder),
      ...(query.path ?? []).map(async (heading) =>
        this.querySqlFilterService.compileHeading(heading, map, binder),
      ),
    ]);
    const sorted = [
      ...(query.sorting ?? []).map(({ field, order }) => ({
        direction: order === "ascending" ? ("asc" as const) : ("desc" as const),
        field,
        term: this.sortTerm(field, map, binder),
      })),
      ...map.ties.map((term) => ({
        direction: "asc" as const,
        field: undefined,
        term,
      })),
    ];
    const { columns, keys, read } = this.selectTerms(sorted, query.columns, {
      binder,
      id: map.items.id,
    });
    const request = { ...query.page, binder, keys, source: `"sorting"` };
    const { clauses, total } =
      map.paging?.(request) ?? this.offsetPaging(request);
    const join =
      read.length === 0 ? "" : `\nleft join "sorting" as s on s."id" = p."id"`;
    // Before the expressions, which may tell of all that is bound.
    const from = `${map.items.from}${binder.joins(map.items.id)}`;
    const statements = [
      ...binder.expressions,
      `"sorting" as (select ${columns.join(", ")} from ${from} where ${conditions.join(" and ")})`,
      ...clauses,
    ];

    return {
      sort: [`p."position"`, `p."id"`],
      sql: `with ${statements.join(",\n")}
select t."total", p."id"${read.join("")}
from (select (${total})::integer as "total") as t
left join "pagination" as p on true${join}`,
    };
  }
}
