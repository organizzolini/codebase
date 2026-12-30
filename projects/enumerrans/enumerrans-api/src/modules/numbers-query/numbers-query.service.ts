import { Injectable } from "@nestjs/common";

import {
  QuerySqlBinder,
  QuerySqlGroupingService,
  QuerySqlPaginationService,
} from "@codebase/persistence";

import { RequestsService } from "../requests/requests.service";

import { NumbersCheckService } from "./modules/numbers-check/numbers-check.service";
import { NumbersMapService } from "./modules/numbers-map/numbers-map.service";

import type { NumbersQueryRequest } from "../requests/requests.types";
import type { NumbersRelation, NumbersStatement } from "./numbers-query.types";

/**
 * Compiles the numbers page's two statements, a level of headings and a page of
 * numbers, each running on Postgres and on DuckDB.
 */
@Injectable()
export class NumbersQueryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly numbersCheckService: NumbersCheckService,
    private readonly numbersMapService: NumbersMapService,
    private readonly requestsService: RequestsService,
    private readonly querySqlGroupingService: QuerySqlGroupingService,
    private readonly querySqlPaginationService: QuerySqlPaginationService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** An unreached level: one row with no heading and no items. */
  private emptyLevel({ metrics = [] }: NumbersQueryRequest): NumbersStatement {
    const columns = [...new Set(metrics)].map(
      (slug) => `, null::double precision as "${slug}"`,
    );

    return {
      parameters: [],
      // One row.
      sort: [`"total"`],
      sql: `select 0 as "total", 0 as "items", null::text as "slug", null::integer as "count"${columns.join("")}`,
    };
  }

  // 🌎 Public Methods

  /**
   * A page of the reached level's headings: `total`, `items`, `slug`, `count`, metrics.
   * @throws NOT_FOUND for an unknown slug, or RangeError for a bad query.
   */
  public async compileLevel(
    request: NumbersQueryRequest,
    relation: NumbersRelation = "enumerrans_analytical.numbers",
  ): Promise<NumbersStatement> {
    const { count } = this.numbersCheckService.check(request);
    const { filter, levels = [], page } = request;
    const { metrics = [], path = [] } = request;
    const level = levels[path.length];
    if (level === undefined) return this.emptyLevel(request);
    const map = this.numbersMapService.mapOf(relation, level);
    const binder = new QuerySqlBinder();
    const statement = await this.querySqlGroupingService.compileLevel(
      {
        field: level,
        filter,
        metrics: this.requestsService
          .metricsOf(metrics)
          .map((metric) => this.numbersMapService.metricOf(metric)),
        order: count?.order,
        page,
        paths: [path.map((heading) => this.headingOf(heading))],
      },
      map,
      binder,
    );

    return { ...statement, parameters: [...binder.parameters] };
  }

  /**
   * A page of the numbers kept: a `total` and `id` per row.
   * @throws NOT_FOUND for an unknown slug, or RangeError for a bad query.
   */
  public async compileNumbers(
    request: NumbersQueryRequest,
    relation: NumbersRelation = "enumerrans_analytical.numbers",
  ): Promise<NumbersStatement> {
    const { number } = this.numbersCheckService.check(request);
    const { filter, page, path = [] } = request;
    const binder = new QuerySqlBinder();
    const statement = await this.querySqlPaginationService.compilePage(
      {
        filter,
        page,
        paths: [path.map((heading) => this.headingOf(heading))],
        sorting: number === undefined ? [] : [number],
      },
      this.numbersMapService.mapOf(relation),
      binder,
    );

    return { ...statement, parameters: [...binder.parameters] };
  }

  /** A `group/filter` heading as the builder reads it. */
  public headingOf(heading: string): { field: string; value: string } {
    const [field = "", value = ""] = heading.split("/");

    return { field, value };
  }

  /** The total a statement repeats on each of its rows. */
  public totalOf(rows: readonly { total: number }[]): number {
    return Math.max(0, ...rows.map(({ total }) => total));
  }
}
