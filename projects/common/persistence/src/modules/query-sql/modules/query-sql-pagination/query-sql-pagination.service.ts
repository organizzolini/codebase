import { Injectable } from "@nestjs/common";

import { QuerySqlFilteringService } from "../query-sql-filtering/query-sql-filtering.service";
import { QuerySqlSelectingService } from "../query-sql-selecting/query-sql-selecting.service";
import { QuerySqlSortingService } from "../query-sql-sorting/query-sql-sorting.service";

import type { AnalyticalStatement } from "../../../postgresql/postgresql.types";
import type { QuerySqlBinder } from "../../query-sql.entities";
import type {
  QuerySqlMap,
  QuerySqlPaginationQuery,
  QuerySqlPaging,
  QuerySqlPagingRequest,
} from "../../query-sql.types";

/**
 * Writes a sorted page of record ids, with their total and the query's own
 * columns, over a project's attribute map.
 */
@Injectable()
export class QuerySqlPaginationService {
  // 🏗 Dependency Injection

  constructor(
    private readonly querySqlFilteringService: QuerySqlFilteringService,
    private readonly querySqlSelectingService: QuerySqlSelectingService,
    private readonly querySqlSortingService: QuerySqlSortingService,
  ) {}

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

  // 🌎 Public Methods

  /**
   * A page of the records `filter` and `path` keep: `total`, `id` and `columns`.
   * @throws RangeError for a bad field, value or sorting.
   */
  public async compilePage(
    query: QuerySqlPaginationQuery,
    map: QuerySqlMap,
    binder: QuerySqlBinder,
  ): Promise<AnalyticalStatement> {
    const condition = await this.querySqlFilteringService.compileKeptCondition(
      query,
      map,
      binder,
    );
    const sorted = this.querySqlSortingService.compileSorting(
      query.sorting,
      map,
      binder,
    );
    const { columns, keys, read } =
      this.querySqlSelectingService.compileColumns(sorted, query.columns, {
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
      `"sorting" as (select ${columns.join(", ")} from ${from} where ${condition})`,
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
